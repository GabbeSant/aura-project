import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { Duplex } from 'node:stream';
import { setTimeout as wait } from 'node:timers/promises';
import { configuration, createBridge } from './bridge.js';
import { attachSerial } from './serial.js';

async function server(t, env = {}) {
  let time = 0;
  const bridge = createBridge(configuration(env), () => time);
  const http = bridge.app.listen(0, '127.0.0.1');
  await once(http, 'listening');
  t.after(() => http.close());
  const base = 'http://127.0.0.1:' + http.address().port + '/api/';
  async function call(path, method = 'GET', body, status = 200, headers = {}) {
    const response = await fetch(base + path, {
      method, body: JSON.stringify(body), headers: {'Content-Type':'application/json', ...headers}
    });
    assert.equal(response.status, status, path);
    return response.json();
  }
  return {bridge,call,tick:ms => {time += ms;}};
}

test('configuração falha em vez de simular acidentalmente', () => {
  for (const env of [{AURA_MODE:'sim'}, {AURA_MODE:'real'}, {PORT:0.5}, {HOST:'0.0.0.0'}, {WEB_ORIGIN:'*'}])
    assert.throws(() => configuration(env));
});

test('simulação explícita, carta única, expiração, reset e LEDs', async t => {
  const {call,tick,bridge} = await server(t);
  assert.throws(() => bridge.connect(() => {}));
  assert.deepEqual(await call('health'), {status:'online',mode:'demo',simulated:true,connected:false});
  for (const id of ['furry1','furry2','furry3']) {
    assert.equal((await call('check-card/'+id)).unlocked,false);
    assert.equal((await call('simulate-card/'+id,'POST')).simulated,true);
    assert.equal((await call('check-card/'+id)).unlocked,true);
    assert.equal(Object.values((await call('status')).cards).filter(Boolean).length,1);
  }
  tick(15000);
  assert.equal((await call('check-card/furry3')).unlocked,false);
  await call('simulate-card/furry1','POST');
  await call('reset-cards','POST');
  assert.equal((await call('status')).lastCard,null);
  for (const [command,led] of [['ACERTOU','verde'],['ERROU','vermelho'],['TESTE_LEDS','verde e vermelho']])
    assert.equal((await call('send-command','POST',{command})).simulatedLed,led);
});

test('entradas inválidas, modo divergente e antiga escrita livre rejeitados', async t => {
  const {call} = await server(t);
  for (const id of ['constructor','abc','furry4','furry1%0A']) await call('check-card/'+id,'GET',undefined,400);
  for (const command of ['RESET','ERRO','ACERTOU\nERROU',null,[]])
    await call('send-command','POST',{command},400);
  await call('game','POST',{},404);
  await call('send-command','POST',{command:'ERROU'},409,{'X-Aura-Mode':'real'});
  await call('reset-cards','POST',{body:'x'.repeat(1200)},413);
});

test('credencial e origem do navegador', async t => {
  const {call} = await server(t,{API_TOKEN:'local-test'});
  await call('health','GET',undefined,401);
  const headers = {Authorization:'Bearer local-test'};
  await call('health','GET',undefined,403,{...headers,Origin:'https://example.org'});
  await call('health','GET',undefined,200,headers);
});

test('real sem dispositivo, leitura fragmentada, escrita, queda e reabertura em serial falsa', async t => {
  const {bridge,call} = await server(t, {AURA_MODE:'real', SERIAL_PORT:'fake'});
  await call('simulate-card/furry1','POST',{},403);
  await call('send-command','POST',{command:'ERROU'},503);
  let port;
  const lines = [];
  class FakePort extends Duplex {
    constructor(options) { super(); port = this; assert.equal(options.baudRate,115200); }
    _read() {}
    _write(data, encoding, done) { lines.push(data.toString()); done(); }
    open(cb) { this.isOpen = true; cb(); }
    close() { this.isOpen = false; this.emit('close'); }
  }
  const stop = attachSerial('fake',bridge,FakePort,60);
  t.after(stop);
  assert.equal((await call('health')).connected,true);
  port.push('UNLOCK_FUR');
  assert.equal((await call('check-card/furry2')).unlocked,false);
  port.push('RY2\r\nMensagem do ESP32\n');
  assert.equal((await call('check-card/furry2')).unlocked,true);
  port.push('UNKNOWN_CARD\nLOG UNLOCK_FURRY1\n');
  assert.equal((await call('status')).lastCard,null);
  port.push('UNLOCK_FURRY1\nUNLOCK_FURRY3\n');
  assert.equal((await call('status')).lastCard,'furry3');
  for (const command of ['ACERTOU','ERROU','TESTE_LEDS']) {
    assert.equal((await call('send-command','POST',{command})).simulated,false);
    assert.equal(lines.at(-1),command+'\n');
  }
  port.close();
  assert.equal((await call('status')).lastCard,null);
  await wait(95);
  assert.equal((await call('health')).connected,true);
  bridge.connect(async () => { throw Error('serial'); });
  await call('send-command','POST',{command:'ACERTOU'},503);
});
