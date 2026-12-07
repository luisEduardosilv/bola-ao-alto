const local =
  ['localhost', '127.0.0.1'].includes(location.hostname) || location.hostname.endsWith('.up.railway.app');

export const API_BASE = local ? '/api' : 'https://bola-ao-alto-production.up.railway.app/api';
