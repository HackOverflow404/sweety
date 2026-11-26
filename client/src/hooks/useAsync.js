import { useCallback, useEffect, useState } from 'react';

/**
 * Runs an async loader on mount and whenever `deps` change.
 * Keeps the previous data while a new request is in flight (no flicker on date changes) and
 * ignores responses that arrive after a newer request has started.
 */
export function useAsync(loader, deps) {
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState({ key: null, data: null, error: null });
  const key = JSON.stringify([...deps, reloadCount]);

  useEffect(() => {
    let ignore = false;
    loader().then(
      (data) => !ignore && setResult({ key, data, error: null }),
      (error) => !ignore && setResult({ key, data: null, error }),
    );
    return () => {
      ignore = true;
    };
    // `key` captures the caller's deps; the loader itself is a new function every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);
  const isCurrent = result.key === key;

  return {
    data: result.data,
    error: isCurrent ? result.error : null,
    loading: !isCurrent,
    reload,
  };
}
