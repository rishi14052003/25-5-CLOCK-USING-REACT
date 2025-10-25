import { useCallback, useMemo, useSyncExternalStore } from 'react';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/** Subscribe to a system preference, including changes made while the app is open. */
export default function useMediaQuery(query) {
  const media = useMemo(() => window.matchMedia(query), [query]);
  const subscribe = useCallback(listener => {
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [media]);

  return useSyncExternalStore(subscribe, () => media.matches);
}

/** Read the live operating-system preference shared by the clock's animations. */
export function useReducedMotion() {
  return useMediaQuery(REDUCED_MOTION);
}
