# PostgreSQL composite indexes — column order matters

A composite (multi-column) B-tree index is sorted by its first column,
then the second, and so on — like a phone book sorted by last name,
then first name. That ordering decides which queries can use it well.

## Example

```sql
CREATE TABLE orders (
  id          BIGSERIAL PRIMARY KEY,
  customer_id BIGINT NOT NULL,
  status      TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Serves: "recent pending orders for one customer"
CREATE INDEX idx_orders_customer_status_created
  ON orders (customer_id, status, created_at DESC);
```

Query it is built for:

```sql
SELECT id, status, created_at
FROM orders
WHERE customer_id = 42
  AND status = 'pending'
ORDER BY created_at DESC
LIMIT 20;
```

## Rules I use

1. **Equality columns first, range/sort column last.**
   `customer_id =` and `status =` narrow to one slice; `created_at`
   then gives ordering inside that slice, so no extra sort step.
2. **Leftmost prefix:** the index above also helps
   `WHERE customer_id = 42` alone, but not `WHERE status = 'pending'`
   alone — `status` is not the leading column.
3. **Don't index everything.** Every index speeds reads but slows
   `INSERT`/`UPDATE` and uses disk. Add one for a real, frequent query.
4. **Verify, don't guess:** run `EXPLAIN ANALYZE <query>;` and check for
   `Index Scan` (good) vs `Seq Scan` on a large table, plus actual time.
   On tiny tables Postgres may correctly prefer a sequential scan.

## Interview one-liner

"Column order in a composite index should follow how the query filters:
equality first, then the range or ORDER BY column, and I confirm with
EXPLAIN ANALYZE instead of assuming the index is used."
