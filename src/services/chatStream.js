// NDJSON tolerates arbitrary network chunk boundaries, including split UTF-8.
export async function requestChatStream(payload, { signal: callerSignal, onEvent = () => {} } = {}) {
  const timeout = AbortSignal.timeout(36_000);
  const signal = callerSignal ? AbortSignal.any([callerSignal, timeout]) : timeout;
  const response = await fetch('/api/chat', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/x-ndjson, application/json' },
    body: JSON.stringify({ ...payload, stream: true, streamRetry: true }), signal,
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    signal.throwIfAborted();
    throw new Error(error.error || `Chat request failed (${response.status})`);
  }
  // Deterministic replies and validation branches can still return ordinary JSON.
  if (response.headers.get('content-type')?.includes('application/json')) {
    const result = await response.json();
    signal.throwIfAborted();
    const hasText = typeof result?.response === 'string' && result.response.trim();
    const hasTranslation = typeof result?.translationKey === 'string' && result.translationKey.trim();
    const hasActions = Array.isArray(result?.actions) && result.actions.length;
    if (!hasText && !hasTranslation && !hasActions) {
      throw new Error('Empty chat response');
    }
    return result;
  }
  if (!response.body || !response.headers.get('content-type')?.includes('application/x-ndjson')) throw new Error('Invalid chat stream');
  const reader = response.body.getReader();
  const cancelReader = () => reader.cancel().catch(() => {});
  signal.addEventListener('abort', cancelReader, { once: true });
  const decoder = new TextDecoder();
  let buffer = '';
  let text = '';
  let done = false;
  const result = {};
  function consume(line) {
    if (!line.trim() || done) return;
    signal.throwIfAborted();
    const event = JSON.parse(line);
    if (event.type === 'error') throw new Error(event.error || 'Chat stream failed');
    if (event.type === 'meta') {
      Object.assign(result, { model: event.model, chatContext: event.chatContext, liveContext: event.liveContext });
      if (event.degraded === true) {
        result.degraded = true;
        result.localizedText = event.localizedText;
      }
    }
    if (event.type === 'context') result.liveContext = event.liveContext;
    if (event.type === 'reset') {
      text = '';
      delete result.actions;
      delete result.degraded;
      delete result.localizedText;
    }
    if (event.type === 'actions') result.actions = event.actions;
    if (event.type === 'delta') {
      if (typeof event.text !== 'string') throw new Error('Invalid chat delta');
      text += event.text;
    }
    if (event.type === 'done') done = true;
    onEvent(event);
  }
  try {
    while (!done) {
      signal.throwIfAborted();
      const chunk = await reader.read();
      signal.throwIfAborted();
      buffer += decoder.decode(chunk.value, { stream: !chunk.done });
      if (buffer.length > 1024 * 1024) throw new Error('Chat frame too large');
      let newline;
      while ((newline = buffer.indexOf('\n')) !== -1) {
        consume(buffer.slice(0, newline));
        buffer = buffer.slice(newline + 1);
      }
      if (chunk.done) { consume(buffer); break; }
    }
    signal.throwIfAborted();
    if (!done) throw new Error('Chat stream interrupted');
    if (!text.trim() && !result.actions?.length) throw new Error('Empty chat response');
    return { ...result, response: text };
  } finally {
    signal.removeEventListener('abort', cancelReader);
    await cancelReader();
    reader.releaseLock();
  }
}

let models = null;
let expires = 0;
let pending = null;
export function warmModelCatalog() {
  if (Date.now() < expires) return Promise.resolve(models);
  if (pending) return pending;
  pending = fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'models' }), signal: AbortSignal.timeout(6000) })
    .then(async response => {
      if (!response.ok) throw new Error('Catalog unavailable');
      const data = await response.json();
      if (!Array.isArray(data.models) || !data.models.every(model => typeof model === 'string')) throw new Error('Invalid catalog');
      models = data.models;
      expires = Date.now() + 3600000;
      return models;
    }).catch(() => { expires = Date.now() + 60000; return models; })
    .finally(() => { pending = null; });
  return pending;
}
