// Reconstrução a partir do firmware, das telas e das listagens 6–7 do TCC.
import express from 'express';
import cors from 'cors';

const ids = ['furry1', 'furry2', 'furry3'];
const commands = ['ACERTOU', 'ERROU', 'TESTE_LEDS'];
const events = new Map(ids.map(id => ['UNLOCK_' + id.toUpperCase(), id]));

export function configuration(env = process.env) {
  const mode = env.AURA_MODE || 'demo';
  const host = env.HOST || '127.0.0.1';
  const port = Number(env.PORT || 3001);
  const token = env.API_TOKEN || '';
  const serialPath = env.SERIAL_PORT?.trim();
  const origin = env.WEB_ORIGIN || 'http://localhost:8081';
  if (!['real', 'demo'].includes(mode)) throw Error('AURA_MODE deve ser real ou demo');
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('PORT inválida');
  if (mode === 'real' && !serialPath) throw Error('Informe SERIAL_PORT no modo real');
  if (!['127.0.0.1', '::1', 'localhost'].includes(host) && token.length < 16)
    throw Error('Para usar a rede local, defina API_TOKEN com pelo menos 16 caracteres');
  if (!/^https?:$/.test(new URL(origin).protocol) || new URL(origin).origin !== origin)
    throw Error('WEB_ORIGIN deve conter apenas a origem HTTP(S)');
  return { mode, host, port, serialPath, token, origin };
}

export function createBridge(config, now = Date.now) {
  const simulated = config.mode === 'demo';
  let writer = null;
  let lastCommand = null;
  let reading = null;
  const reset = () => { reading = null; };
  const device = () => ({ mode: config.mode, simulated, connected: writer !== null });
  function connect(write) {
    if (simulated) throw Error('Serial desabilitada na demonstração');
    reset();
    writer = write;
  }
  function receive(line) {
    if (!simulated && !writer) return;
    const event = line.trim();
    if (event === 'UNKNOWN_CARD') reset();
    const id = events.get(event);
    if (id) reading = { id, at: now() };
  }
  function current() {
    if (reading && now() - reading.at >= 15000) reset();
    return reading?.id ?? null;
  }

  const app = express();
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (req.headers.origin && req.headers.origin !== config.origin)
      return res.status(403).json({ error: 'Origem não permitida' });
    next();
  });
  app.use(cors({ origin: config.origin, methods: ['GET', 'POST'] }));
  app.use((req, res, next) => {
    if (req.get('X-Aura-Mode') && req.get('X-Aura-Mode') !== config.mode)
      return res.status(409).json({ error: 'O modo do servidor mudou' });
    if (config.token && req.get('authorization') !== 'Bearer ' + config.token)
      return res.status(401).json({ error: 'Credencial necessária' });
    next();
  });
  app.use(express.json({ limit: '1kb' }));
  app.get('/api/health', (_, res) => res.json({ status: 'online', ...device() }));
  app.get('/api/status', (_, res) => {
    const lastCard = current();
    res.json({ ...device(), lastCard, lastCommand,
      cards: Object.fromEntries(ids.map(id => [id, id === lastCard])) });
  });
  app.param('id', (_, res, next, id) => {
    if (!ids.includes(id)) return res.status(400).json({ error: 'Carta inválida' });
    next();
  });
  app.get('/api/check-card/:id', ({ params: { id } }, res) => {
    res.json({ ...device(), cardId: id, unlocked: current() === id });
  });
  app.post('/api/reset-cards', (_, res) => {
    reset();
    res.json({ ...device(), success: true });
  });
  app.post('/api/simulate-card/:id', ({ params: { id } }, res) => {
    if (!simulated) return res.status(403).json({ error: 'Simulação desativada' });
    receive('UNLOCK_' + id.toUpperCase());
    res.json({ ...device(), success: true, cardId: id });
  });
  app.post('/api/send-command', async (req, res) => {
    const command = req.body?.command;
    if (!commands.includes(command)) return res.status(400).json({ error: 'Comando inválido' });
    if (!simulated && !writer) return res.status(503).json({ error: 'Serial desconectada' });
    try {
      if (!simulated) await writer(command + '\n');
      lastCommand = command;
      const leds = { ACERTOU: 'verde', ERROU: 'vermelho', TESTE_LEDS: 'verde e vermelho' };
      res.json({ ...device(), success: true, command, simulatedLed: simulated ? leds[command] : null });
    } catch {
      res.status(503).json({ error: 'Falha na escrita serial' });
    }
  });
  app.use((_, res) => res.status(404).json({ error: 'Rota desconhecida' }));
  app.use((err, req, res, next) => {
    res.status(err.status === 413 ? 413 : 400).json({ error: 'Requisição inválida' });
  });
  return { app, connect, receive };
}
