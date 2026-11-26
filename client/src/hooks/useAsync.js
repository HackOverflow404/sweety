import { useCallback, useEffect, useState } from 'react';

/**
 * Runs an async loader on mount and whenever `deps` change.
 * Ignores results that arrive after a newer request has started (e.g. quick date changes).
 */
export function useAsync(loader, deps) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [reloadCount, setReloadCount] = useState(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps -- callers pass their own deps
  const load = useCallback(loader, deps);

  useEffect(() => {
    let ignore = false;
    setState((previous) => ({ ...previous, loading: true, error: null }));

    load()
      .then((data) => !ignore && setState({ data, error: null, loading: false }))
      .catch((error) => !ignore && setState({ data: null, error, loading: false }));

    return () => {
      ignore = true;
    };
  }, [load, reloadCount]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);
  return { ...state, reload };
}
