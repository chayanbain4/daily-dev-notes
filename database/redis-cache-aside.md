# Redis Cache-Aside Pattern (Node)

Cache-aside: the app checks Redis first; on a miss it reads the
database, stores the result in Redis with a TTL, then returns it.

```js
import { createClient } from "redis";
const redis = createClient();
await redis.connect();

async function getUser(id) {
  const key = `user:${id}`;
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached); // cache hit

  const user = await db.users.findById(id); // cache miss -> DB
  if (user) {
    await redis.set(key, JSON.stringify(user), { EX: 300 }); // 5 min TTL
  }
  return user;
}
```

## Invalidation
On update, delete the key so the next read reloads fresh data:

```js
await db.users.update(id, data);
await redis.del(`user:${id}`);
```

## Notes
- Always set a TTL - without it stale data can live forever.
- Cache only hot, read-heavy data; caching everything wastes memory.
- Watch for cache stampede: many requests missing at once and hitting
  the DB together when a popular key expires.
