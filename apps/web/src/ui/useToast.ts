import { useCallback, useEffect, useRef, useState } from 'react';

export function useToast(): [string | null, (text: string, ms?: number) => void] {
  const [msg, setMsg] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const show = useCallback((text: string, ms = 2400) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setMsg(text);
    timerRef.current = window.setTimeout(() => setMsg(null), ms);
  }, []);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  return [msg, show];
}
