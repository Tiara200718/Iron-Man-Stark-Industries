import { useEffect, useState } from 'react';

function useQuery(query: string) {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(query).matches : false,
  );
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [query]);
  return matches;
}

export const useFinePointer = () => useQuery('(hover: hover) and (pointer: fine)');
export const useReducedMotionPref = () => useQuery('(prefers-reduced-motion: reduce)');
export const useDesktop = () => useQuery('(min-width: 1024px)');
