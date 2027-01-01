// useLocalStorage: state synced to localStorage, JSON-serialised.
// Lazy initializer reads once on mount; setter accepts value or updater fn
// (same API as useState). Guards try/catch for private mode / quota errors.
import { useState, useCallback } from "react";

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : initialValue;
    } catch { return initialValue; }
  });

  const set = useCallback((next) => {
    setValue((prev) => {
      const resolved = typeof next === "function" ? next(prev) : next;
      try { window.localStorage.setItem(key, JSON.stringify(resolved)); } catch {}
      return resolved;
    });
  }, [key]);

  return [value, set];
}
// Usage: const [theme, setTheme] = useLocalStorage("theme", "light");
