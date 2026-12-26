import { configuration, createBridge } from './bridge.js';

const config = configuration();
const bridge = createBridge(config);
const http = bridge.app.listen(config.port, config.host, () => {
  console.log('AURA | ' + config.mode + ' | HTTP ' + config.port);
});
if (config.mode === 'real') {
  const { attachSerial } = await import('./serial.js');
  http.on('close', attachSerial(config.serialPath, bridge));
}
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => http.close());
