const env = require('../config/env');
const httpError = require('../utils/httpError');

// Calls the Python FastAPI AI service. The browser never talks to it directly.
module.exports = async function callAI(path, payload) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 120000);
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (env.aiServiceKey) headers['x-api-key'] = env.aiServiceKey;
    const r = await fetch(`${env.aiServiceUrl}${path}`, {
      method: 'POST', headers, body: JSON.stringify(payload), signal: ctrl.signal,
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw httpError(r.status === 503 ? 503 : 502, data.detail || 'AI service error');
    return data;
  } catch (err) {
    if (err.status) throw err;
    throw httpError(503, 'AI service is offline. Start Ollama and the FastAPI service (see README).');
  } finally {
    clearTimeout(timer);
  }
};
