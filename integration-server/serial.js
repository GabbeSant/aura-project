import { SerialPort, ReadlineParser } from 'serialport';

// A porta pode separar uma linha em vários blocos ou entregar várias de uma vez.
export function attachSerial(path, bridge, Port = SerialPort, retryMs = 3000) {
  const port = new Port({ path, baudRate: 115200, autoOpen: false });
  let parser;
  let retry;
  let stopped = false;
  function disconnected() {
    bridge.connect(null);
    if (parser) {
      port.unpipe(parser);
      parser.destroy();
      parser = null;
    }
    if (stopped || retry) return;
    console.warn('Serial indisponível. Nova tentativa automática.');
    retry = setTimeout(open, retryMs);
  }
  function open() {
    retry = null;
    if (stopped) return;
    port.open(error => {
      if (error) return disconnected();
      if (stopped) return port.close();
      parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));
      parser.on('data', bridge.receive);
      bridge.connect(line => new Promise((resolve, reject) => {
        port.write(line, error => error ? reject(error) : resolve());
      }));
      console.log('Serial aberta em modo real.');
    });
  }
  port.on('close', disconnected);
  port.on('error', () => {
    if (port.isOpen) port.close();
    else disconnected();
  });
  open();
  return () => {
    stopped = true;
    clearTimeout(retry);
    disconnected();
    if (port.isOpen) port.close();
  };
}
