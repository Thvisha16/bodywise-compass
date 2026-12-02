import { useState } from 'react';

export function useLocalData<T>(key: string, initial: T) {
  const [data, setData] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) as T : initial;
    } catch {
      return initial;
    }
  });
  const [available, setAvailable] = useState(true);

  function save(next: T) {
    setData(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setAvailable(true);
    } catch {
      setAvailable(false);
    }
  }

  return [data, save, available] as const;
}
