import { useEffect, useState } from 'react';

export function readStoredValue(key, fallback, validate = () => true) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw !== null) {
      const value = JSON.parse(raw);
      if (validate(value)) return value;
    }
  } catch {
    // Storage can be unavailable or contain data from an older installation.
  }
  return typeof fallback === 'function' ? fallback() : fallback;
}

export function writeStoredValue(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // In private or storage-limited contexts, settings still work in memory.
  }
}

/** Persists a setting under a stable key. Its fallback may be a lazy initializer. */
export default function useLocalStorage(key, fallback, validate) {
  const [value, setValue] = useState(() => readStoredValue(key, fallback, validate));
  useEffect(() => { writeStoredValue(key, value); }, [key, value]);
  return [value, setValue];
}
