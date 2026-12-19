import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useFinePointer, useReducedMotionPref } from '../hooks/useMedia';

/**
 * Refined Stark Industries ambient cursor halo.
 * - Keeps the native OS cursor completely intact (never breaks text selection, inputs, or accessibility).
 * - Renders only on fine-pointer desktops when reduced motion is off.
 * - Subtle cyan glow ring around interactive elements; completely disabled on touch/mobile.
 */
export default function CustomCursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotionPref();
  const enabled = fine && !reduced;

  const x = useMotionValue(-120);
  const y = useMotionValue(-120);
  const sx = useSpring(x, { stiffness: 420, damping: 34, mass: 0.35 });
  const sy = useSpring(y, { stiffness: 420, damping: 34, mass: 0.35 });

  const [interactive, setInteractive] = useState(false);
  const [textTarget, setTextTarget] = useState(false);
  const [visible, setVisible] = useState(false);
  const [down, setDown] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        setVisible(false);
        return;
      }
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);

      const el = e.target as HTMLElement | null;
      const isText = Boolean(el?.closest('input,textarea,select,[contenteditable="true"]'));
      setTextTarget(isText);
      setInteractive(!isText && Boolean(el?.closest('a,button,[role="button"],[role="menuitem"],[role="option"]')));
    };

    const leave = () => setVisible(false);
    const press = () => setDown(true);
    const release = () => setDown(false);

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    window.addEventListener('pointerdown', press, { passive: true });
    window.addEventListener('pointerup', release, { passive: true });

    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      window.removeEventListener('pointerdown', press);
      window.removeEventListener('pointerup', release);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  const size = interactive ? 34 : 18;
  const opacity = !visible || textTarget ? 0 : interactive ? 0.9 : 0.42;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[200] rounded-full border"
      style={{
        x: sx,
        y: sy,
        translateX: '-50%',
        translateY: '-50%',
      }}
      animate={{
        width: size,
        height: size,
        opacity,
        scale: down ? 0.86 : 1,
        borderColor: interactive ? 'rgba(125,211,252,0.7)' : 'rgba(125,211,252,0.32)',
        backgroundColor: interactive ? 'rgba(125,211,252,0.08)' : 'rgba(125,211,252,0)',
        boxShadow: interactive
          ? '0 0 18px rgba(125,211,252,0.28), inset 0 0 8px rgba(125,211,252,0.12)'
          : '0 0 0 rgba(125,211,252,0)',
      }}
      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
    />
  );
}
