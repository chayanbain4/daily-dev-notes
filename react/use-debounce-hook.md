# useDebounce Hook (React)

Delay updating a value until the user stops changing it - useful for
search inputs so we do not fire an API call on every keystroke.

```tsx
import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id); // cancel previous timer on change
  }, [value, delay]);

  return debounced;
}
```

## Usage
```tsx
const [query, setQuery] = useState("");
const debouncedQuery = useDebounce(query, 400);

useEffect(() => {
  if (debouncedQuery) fetch(`/api/search?q=${debouncedQuery}`);
}, [debouncedQuery]);
```

## Notes
- Cleanup clearing the timeout is the key part - without it, stale
  timers fire and set old values.
- Debounce (wait for pause) vs throttle (run at most every X ms):
  search input = debounce, scroll handler = throttle.
