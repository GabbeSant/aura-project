// Serviço reconstruído. O modo sempre vem do servidor de integração.
export function createApi(base, token = '') {
  async function request(path, method = 'GET', body, expectedMode) {
    const timeout = new AbortController();
    const timer = setTimeout(() => timeout.abort(), 5000);
    try {
      const headers = {};
      if (expectedMode) headers['X-Aura-Mode'] = expectedMode;
      if (token) headers.Authorization = 'Bearer ' + token;
      if (body) headers['Content-Type'] = 'application/json';
      const res = await fetch(base.replace(/\/+$/, '') + '/api/' + path, {
        method, signal: timeout.signal, headers, body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (!['demo','real'].includes(data.mode) || data.simulated !== (data.mode === 'demo'))
        throw new Error('Servidor incompatível');
      return data;
    } finally {
      clearTimeout(timer);
    }
  }
  return {
    health: () => request('health'),
    reset: mode => request('reset-cards', 'POST', undefined, mode),
    check: id => request('check-card/' + encodeURIComponent(id)),
    simulate: id => request('simulate-card/' + encodeURIComponent(id), 'POST'),
    sendCommand: (command, mode) => request('send-command', 'POST', { command }, mode),
  };
}

export const api = createApi(
  process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:3001',
  process.env.EXPO_PUBLIC_API_TOKEN,
);
