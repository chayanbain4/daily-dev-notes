# Fixed-Window Rate Limiter Middleware (Node / Express)

## Idea
Limit how many requests one client can make in a time window, e.g.
100 requests per minute per IP. This protects login/OTP endpoints from
brute force and keeps one noisy client from starving everyone else.

## How it works
- Keep a `Map` of `key -> { count, resetAt }`.
- On each request: if there is no entry, or the window has expired,
  start a fresh window with `count = 1`.
- Otherwise increment the count. If it exceeds `max`, reply `429`
  with a `Retry-After` header (seconds until the window resets).
- Set `X-RateLimit-Limit` / `X-RateLimit-Remaining` so clients can
  back off before hitting the limit.

```js
// rateLimiter.js
function rateLimiter({ windowMs = 60_000, max = 100 } = {}) {
  const hits = new Map(); // key -> { count, resetAt }

  // Periodically drop expired entries so the Map cannot grow forever.
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(key);
    }
  }, windowMs);
  cleanup.unref?.(); // do not keep the process alive just for cleanup

  return function (req, res, next) {
    const key = req.ip; // use user id instead when authenticated
    const now = Date.now();
    let entry = hits.get(key);

    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;

    res.setHeader("X-RateLimit-Limit", String(max));
    res.setHeader("X-RateLimit-Remaining", String(Math.max(0, max - entry.count)));

    if (entry.count > max) {
      res.setHeader("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
      return res.status(429).json({ error: "Too many requests, please retry later." });
    }
    return next();
  };
}

module.exports = rateLimiter;

// Usage:
// const rateLimiter = require("./rateLimiter");
// app.use("/api/auth", rateLimiter({ windowMs: 15 * 60_000, max: 20 }));
// app.use("/api", rateLimiter()); // general limit: 100/min
```

## Trade-offs / production notes
- **Fixed window** is simple, but a client can burst 2x `max` across a
  window boundary (end of one window + start of the next). A sliding
  window or token bucket smooths this out.
- **In-memory state** only works for a single instance. With multiple
  servers/load balancing, move the counters to Redis (`INCR` + `EXPIRE`
  on first hit) so every instance shares the same count.
- Key by **user id** for authenticated routes and by IP for public ones;
  behind a proxy, make sure Express `trust proxy` is set correctly or
  every request will appear to come from the proxy's IP.
- Return `429` (not `403`) and always include `Retry-After`.
