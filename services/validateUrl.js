const dns = require('dns');

/**
 * Validates input URL using:
 * 1) URL parser (must be http/https)
 * 2) dns.lookup(hostname) (must resolve)
 * Returns: { ok: true, hostname } or { ok: false }
 */
function validateUrl(inputUrl) {
  if (typeof inputUrl !== 'string' || inputUrl.trim() === '') return Promise.resolve({ ok: false });

  let parsed;
  try {
    parsed = new URL(inputUrl);
  } catch {
    return Promise.resolve({ ok: false });
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return Promise.resolve({ ok: false });
  }

  const hostname = parsed.hostname;
  return new Promise((resolve) => {
    dns.lookup(hostname, (err) => {
      if (err) return resolve({ ok: false });
      resolve({ ok: true, hostname });
    });
  });
}

module.exports = { validateUrl };
