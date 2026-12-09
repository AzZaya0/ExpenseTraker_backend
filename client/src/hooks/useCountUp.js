import { useEffect, useRef, useState } from 'react';

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/**
 * Counts a number up from 0 to `target` (ease-out, ~600 ms) the first time it is shown.
 * With `enabled` false, or when the user prefers reduced motion, it returns `target` as is.
 * Later changes to `target` (another month, a background refresh) jump straight to the new value.
 */
export function useCountUp(target, enabled, duration = 600) {
    const animate = useRef(enabled && !prefersReducedMotion());
    const [value, setValue] = useState(animate.current ? 0 : target);

    useEffect(() => {
        if (!animate.current) {
            setValue(target);
            return undefined;
        }
        let frame;
        const start = performance.now();
        const tick = (now) => {
            const t = Math.min(1, (now - start) / duration);
            setValue(target * (1 - (1 - t) ** 3));
            if (t < 1) frame = requestAnimationFrame(tick);
            else animate.current = false; // done: from now on, follow `target` directly
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [target, duration]);

    return value;
}

/** A number that counts up on first show, rendered through `format` */
export function CountUp({ value, format, animate }) {
    return format(useCountUp(value, animate));
}
