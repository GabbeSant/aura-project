import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFileSync, readdirSync } from 'node:fs';
import { configuration, createBridge } from '../integration-server/bridge.js';
import { createApi } from '../mobile/api.js';
import { cards, identify } from '../mobile/cards.js';

const source = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('cliente mobile com o Express em porta efêmera', async (t) => {
  const server = createBridge(configuration({ API_TOKEN: 'local-test' })).app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const url = 'http://127.0.0.1:' + server.address().port;
  const api = createApi(url, 'local-test');
  await assert.rejects(createApi(url).health(), /401/);
  assert.equal((await api.health()).mode, 'demo');
  for (const card of cards) {
    await api.reset('demo');
    assert.equal((await api.check(card.id)).unlocked, false);
    await api.simulate(card.id);
    assert.equal((await api.check(card.id)).unlocked, true);
  }
  assert.equal((await api.sendCommand('ACERTOU', 'demo')).simulatedLed, 'verde');
  await assert.rejects(api.sendCommand('ACERTOU', 'real'), /409/);
});

test('QR, firmware e rotas dos nove jogos', () => {
  const stack = [...source('mobile/App.js').matchAll(/Stack.Screen name="(\w+)"/g)].map((m) => m[1]);
  assert.equal(new Set(stack).size, 23);
  for (const input of ['abc', 'https://example.org/furry1', 'furry1furry2', null])
    assert.equal(identify(input), undefined);
  for (const [i, card] of cards.entries()) {
    assert.equal(identify(' FURRY' + (i + 1) + ' '), card);
    assert.equal(card.name, ['Luno', 'Mobi', 'Nocti'][i]);
    assert.equal(card.id, 'furry' + (i + 1));
    assert(!stack.includes(card.id));
    for (const route of [card.profile, card.gate, card.menu, ...card.games]) {
      assert(stack.includes(route), route);
      const file = 'mobile/screens/' + route + 'Screen.js';
      assert(source(file).includes('function ' + route + 'Screen('), file);
    }
    for (const route of [card.profile, card.gate, card.menu]) {
      assert(source('mobile/screens/' + route + 'Screen.js').includes("character('" + card.name + "')"));
    }
    assert(source('firmware/src/main.cpp').includes('UNLOCK_' + card.id.toUpperCase()));
  }
  assert.equal(new Set(cards.flatMap((c) => c.games)).size, 9);
});

test('caminhos e maiúsculas dos recursos e imports locais', () => {
  const list = (dir) =>
    readdirSync(new URL('../' + dir + '/', import.meta.url), { recursive: true }).map((name) =>
      name.replaceAll('\\', '/'),
    );
  const files = new Set([
    ...list('mobile/screens').map((n) => 'screens/' + n),
    ...list('mobile/assets').map((n) => 'assets/' + n),
    ...readdirSync(new URL('../mobile/', import.meta.url)),
  ]);
  const { expo } = JSON.parse(source('mobile/app.json'));
  for (const path of [expo.icon, expo.splash.image, expo.web.favicon, expo.android.adaptiveIcon.foregroundImage]) {
    assert(files.has(path.slice(2)), path);
  }
  for (const name of files) {
    if (name.startsWith('assets/')) assert.match(name, /^[a-z0-9.\/-]+$/);
    if (!name.endsWith('.js')) continue;
    for (const [, path] of source('mobile/' + name).matchAll(/(?:from\s+|require\()['"](\..+?)['"]/g)) {
      const target = new URL(path, 'https://local/' + name).pathname.slice(1);
      assert(files.has(target) || files.has(target + '.js'), name + ' → ' + target);
    }
  }
  const images = list('website/public/images');
  for (const page of ['index', 'login', 'cadastro', 'perfil', 'termos', 'privacidade', 'excluir-dados']) {
    const html = source('website/' + page + '.html');
    assert(html.includes('Conheça a versão original — 2025'));
    assert(source('website/legacy/' + page + '.html').includes('Voltar à versão atual'));
    for (const [, name] of html.matchAll(/\/images\/([\w.-]+)/g)) assert(images.includes(name), name);
  }
});
