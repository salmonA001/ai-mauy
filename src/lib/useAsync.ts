import { useEffect, useState } from 'react';

/** Run an async loader whenever `deps` change. Errors are rethrown during render. */
export function useAsync<T>(load: () => Promise<T>, deps: readonly unknown[]): T | undefined {
  const [state, setState] = useState<{ data?: T; error?: unknown }>({});

  useEffect(() => {
    let cancelled = false;
    setState({});
    load().then(
      (data) => !cancelled && setState({ data }),
      (error) => !cancelled && setState({ error }),
    );
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  if (state.error) throw state.error;
  return state.data;
}
