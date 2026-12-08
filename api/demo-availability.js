import { demoChannels, frameUrl } from '../src/data/demoChannels.js';

// The browser deliberately hides cross-origin frame errors. Check public response
// headers on demand, without accepting arbitrary URLs or forwarding visitor data.
export function framingBlocked(headers, childOrigin, parentOrigin) {
  const policies = (headers.get('content-security-policy') ?? '').split(',');
  const ancestorRules = policies.flatMap(policy => {
    const rule = policy.split(';').map(value => value.trim()).find(value => /^frame-ancestors(?:\s|$)/i.test(value));
    return rule ? [rule.split(/\s+/).slice(1)] : [];
  });
  if (!ancestorRules.length) {
    const option = headers.get('x-frame-options')?.trim().toUpperCase();
    return option === 'DENY' || (option === 'SAMEORIGIN' && childOrigin !== parentOrigin);
  }
  // Only report a definite denial. Leave more complex source expressions to the browser.
  return ancestorRules.some(sources => sources.every(source => {
    if (source === "'none'") return true;
    if (source === "'self'") return childOrigin !== parentOrigin;
    if (/^https?:\/\/[\w.-]+(?::\d+)?$/i.test(source)) return new URL(source).origin !== parentOrigin;
    return false;
  }));
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ status: 'unknown' });
  const id = new URL(req.url, 'http://localhost').searchParams.get('id');
  const project = demoChannels.find(entry => entry.id === id);
  if (!project) return res.status(404).json({ status: 'unknown' });
  const url = new URL(frameUrl(project));
  const allowed = [url.origin];
  if (project.id === 'portfolio') allowed.push('https://www.gustavoryan.me');
  const parent = new URL(`${req.headers['x-forwarded-proto'] === 'http' ? 'http' : 'https'}://${req.headers.host}`).origin;
  let status = 'unknown';
  const signal = AbortSignal.timeout(5000);
  try {
    let current = url;
    for (let hop = 0; hop < 3 && allowed.includes(current.origin); hop++) {
      const result = await fetch(current, { method: 'HEAD', redirect: 'manual', signal });
      if (result.status >= 300 && result.status < 400 && result.headers.has('location')) {
        current = new URL(result.headers.get('location'), current);
        continue;
      }
      if (result.ok) status = framingBlocked(result.headers, current.origin, parent) ? 'blocked' : 'available';
      else if ([404, 410].includes(result.status) || result.status >= 500) status = 'offline';
      break;
    }
  } catch { /* An inconclusive HEAD request leaves the interactive attempt available. */ }
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=120');
  return res.status(200).json({ status });
}
