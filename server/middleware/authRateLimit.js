const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;

export default function authRateLimit(req, res, next) {
  const now = Date.now();
  const key = req.ip || req.socket.remoteAddress || 'unknown';
  let entry = attempts.get(key);

  if (!entry || now >= entry.resetAt) {
    entry = { count: 0, resetAt: now + WINDOW_MS };
    attempts.set(key, entry);
  }

  entry.count += 1;
  if (entry.count > MAX_ATTEMPTS) {
    const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    res.set('Retry-After', String(retryAfter));
    return res.status(429).json({ message: 'Too many login or signup attempts. Try again later.' });
  }

  // Keep the in-memory map bounded in long-running demo deployments.
  if (attempts.size > 10000) {
    for (const [address, value] of attempts) {
      if (now >= value.resetAt) attempts.delete(address);
    }
  }
  return next();
}
