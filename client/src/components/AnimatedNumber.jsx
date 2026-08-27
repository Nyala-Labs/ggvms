import { useEffect, useMemo, useRef, useState } from 'react';

/**
 * Counts from the previous value to `value` on mount (and when `value` changes).
 * Uses requestAnimationFrame with an ease-out curve for a smooth, premium feel.
 *
 * - Preserves decimal precision of the target value (hours can be fractional).
 * - Handles mid-animation value changes without jumping backward.
 */
export default function AnimatedNumber({ value, duration = 900, format }) {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(target);
  const lastShownRef = useRef(target); // where the next animation starts from
  const displayRef = useRef(target); // always-current visible value (for cleanup)

  // Figure out how many decimals the target has so totals like 17.5 stay 17.5.
  const decimals = useMemo(() => {
    if (Number.isInteger(target)) return 0;
    const s = target.toString();
    const frac = s.split('.')[1];
    return frac ? Math.min(frac.length, 2) : 0;
  }, [target]);

  useEffect(() => {
    const from = lastShownRef.current;
    if (from === target) {
      setDisplay(target);
      return undefined;
    }
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const current = from + (target - from) * eased;
      lastShownRef.current = current;
      displayRef.current = current;
      setDisplay(current);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        lastShownRef.current = target;
        displayRef.current = target;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      // If interrupted mid-animation, resume from the visible value next time.
      lastShownRef.current = displayRef.current;
    };
  }, [target, duration]);

  const rendered = format
    ? format(display)
    : decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString();

  return <>{rendered}</>;
}
