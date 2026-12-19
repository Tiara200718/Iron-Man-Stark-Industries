import { useEffect, useId, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform, type HTMLMotionProps } from 'framer-motion';
import { useFinePointer, useReducedMotionPref } from '../hooks/useMedia';

export const EASE = [0.22, 1, 0.36, 1] as const;

/** Thin top scroll progress indicator spanning the entire viewport. */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[75] h-[2px] origin-left bg-gradient-to-r from-crimson via-stark-gold to-arc"
    />
  );
}

/** Graceful lazy-loaded cinematic image with fallback gradient backdrop. */
export function CinematicImage({
  src,
  alt,
  className = '',
  imgClassName = 'object-cover object-center',
  fallbackGradient = 'linear-gradient(145deg, #1b070c, #07070a)',
}: {
  src?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackGradient?: string;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: fallbackGradient }}>
      {src && !failed && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
        />
      )}
    </div>
  );
}

/** Wraps a button/control so it subtly attracts toward the pointer on fine-pointer desktops. */
export function Magnetic({ children, strength = 0.28, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const fine = useFinePointer();
  const reduced = useReducedMotionPref();
  const x = useSpring(0, { stiffness: 220, damping: 18 });
  const y = useSpring(0, { stiffness: 220, damping: 18 });
  const active = fine && !reduced;

  const onMove = (e: RPointerEvent<HTMLSpanElement>) => {
    if (!active) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.span className={`inline-flex ${className}`} style={{ x, y }} onPointerMove={onMove} onPointerLeave={reset}>
      {children}
    </motion.span>
  );
}

/** Subtle 3D perspective tilt with dynamic metallic glare on desktop. Flat on touch or reduced motion. */
export function Tilt({
  children,
  max = 5,
  className = '',
  glare = true,
  ...rest
}: { children: ReactNode; max?: number; className?: string; glare?: boolean } & Omit<HTMLMotionProps<'div'>, 'children'>) {
  const fine = useFinePointer();
  const reduced = useReducedMotionPref();
  const active = fine && !reduced;
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [max, -max]), { stiffness: 180, damping: 20 });
  const ry = useSpring(useTransform(px, [0, 1], [-max, max]), { stiffness: 180, damping: 20 });
  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const glareBg = useTransform([gx, gy], ([a, b]) => `radial-gradient(circle at ${a} ${b}, rgba(245,196,81,0.14), transparent 60%)`);

  return (
    <motion.div
      {...rest}
      className={`relative [transform-style:preserve-3d] ${className}`}
      style={active ? { rotateX: rx, rotateY: ry, transformPerspective: 1000, ...(rest.style as object) } : rest.style}
      onPointerMove={(e) => {
        if (!active) return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width);
        py.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => {
        px.set(0.5);
        py.set(0.5);
      }}
    >
      {children}
      {active && glare && (
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] mix-blend-overlay" style={{ background: glareBg }} />
      )}
    </motion.div>
  );
}

/** Word-by-word blur-to-focus reveal for cinematic headings. */
export function RevealText({
  text,
  className = '',
  delay = 0,
  as = 'span',
}: {
  text: string;
  className?: string;
  delay?: number;
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p';
}) {
  const reduced = useReducedMotionPref();
  const Tag = motion[as];
  if (reduced) {
    const Plain = as;
    return <Plain className={className}>{text}</Plain>;
  }
  const words = text.split(' ');
  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-4% 0px' }}
      transition={{ staggerChildren: 0.05, delayChildren: delay }}
      aria-label={text}
    >
      {words.map((w, i) => (
        <span key={`${w}-${i}`} aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span
            className="inline-block"
            variants={{
              hidden: { y: '105%', opacity: 0, filter: 'blur(8px)' },
              show: { y: '0%', opacity: 1, filter: 'blur(0px)', transition: { duration: 0.8, ease: EASE } },
            }}
          >
            {w}
            {i < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/** Kicker + big display heading used across every saga section. */
export function SectionHeading({
  kicker,
  title,
  aside,
  gold = false,
  arc = false,
  headingAs = 'h2',
}: {
  kicker: string;
  title: string;
  aside?: ReactNode;
  gold?: boolean;
  arc?: boolean;
  headingAs?: 'h1' | 'h2';
}) {
  const accentText = arc ? 'text-arc' : gold ? 'text-stark-gold' : 'text-crimson-2';
  const accentLine = arc ? 'bg-arc' : gold ? 'bg-stark-gold' : 'bg-crimson-2';
  return (
    <div className="gutter mb-7 flex flex-wrap items-end justify-between gap-4 md:mb-10">
      <div>
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65, ease: EASE }}
          className={`mb-2.5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.34em] ${accentText}`}
        >
          <span className={`h-px w-9 ${accentLine}`} />
          {kicker}
        </motion.div>
        <RevealText as={headingAs} text={title} className="font-display text-[clamp(2.35rem,5.8vw,4.85rem)] leading-[0.88] tracking-wide text-bone" />
      </div>
      {aside}
    </div>
  );
}

/** Lightweight ember/spark/energy canvas particles that automatically pause off-screen. */
export function Particles({ count = 42, color = '245,196,81', className = '' }: { count?: number; color?: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotionPref();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || reduced) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const dots = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.5 + 0.35,
      vx: (Math.random() - 0.5) * 0.00012,
      vy: -Math.random() * 0.00024 - 0.00005,
      a: Math.random() * 0.55 + 0.14,
      tw: Math.random() * Math.PI * 2,
    }));

    let raf = 0;
    let running = false;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.tw += dt * 0.002;
        if (d.y < -0.02) {
          d.y = 1.02;
          d.x = Math.random();
        }
        if (d.x < -0.02) d.x = 1.02;
        if (d.x > 1.02) d.x = -0.02;
        const alpha = d.a * (0.55 + 0.45 * Math.sin(d.tw));
        ctx.beginPath();
        ctx.fillStyle = `rgba(${color},${alpha})`;
        ctx.arc(d.x * w, d.y * h, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(tick);
      } else if (!entry.isIntersecting && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(canvas);
    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [count, color, reduced]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}

/**
 * Signature Stark Arc Reactor centerpiece.
 * Multi-layered mechanical rings, palladium/gold electromagnetic coils,
 * counter-rotating telemetry ticks, triangular Mark VI prism, and energy core.
 */
export function ArcReactor({
  size = 260,
  boosted = false,
  variant = 'mk6',
  onClick,
  className = '',
  label,
}: {
  size?: number;
  boosted?: boolean;
  variant?: 'mk1' | 'mk6' | 'mk85';
  onClick?: () => void;
  className?: string;
  label?: string;
}) {
  const reduced = useReducedMotionPref();
  const uid = useId().replace(/:/g, '');
  const coilColor = variant === 'mk1' ? '#f59e0b' : variant === 'mk85' ? '#f5c451' : '#c8ced8';
  const coreLight = variant === 'mk1' ? '#fde68a' : '#bae6fd';
  const coreMid = variant === 'mk1' ? '#f59e0b' : '#38bdf8';

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={label ?? (onClick ? 'Pulse Arc Reactor core' : 'Arc Reactor core')}
      disabled={!onClick}
      className={`group relative flex items-center justify-center rounded-full focus-visible:outline-none ${onClick ? 'cursor-pointer' : 'cursor-default'} ${className}`}
      style={{ width: size, height: size }}
      whileHover={onClick && !reduced ? { scale: 1.04 } : undefined}
      whileTap={onClick && !reduced ? { scale: 0.96 } : undefined}
    >
      {/* Controlled cinematic light halo */}
      <div
        aria-hidden
        className="absolute inset-[-22%] rounded-full blur-2xl transition-all duration-700"
        style={{
          background: boosted
            ? `radial-gradient(circle, ${coreMid}88, rgba(245,196,81,0.28) 46%, rgba(229,19,43,0.16) 70%, transparent 82%)`
            : `radial-gradient(circle, ${coreMid}4d, rgba(245,196,81,0.08) 52%, transparent 78%)`,
        }}
      />

      {/* Outer precision bezel & degree ticks (static housing) */}
      <svg viewBox="0 0 240 240" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <radialGradient id={`bezel-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="68%" stopColor="#08080c" stopOpacity="0.96" />
            <stop offset="86%" stopColor="#1e222b" stopOpacity="0.95" />
            <stop offset="94%" stopColor="#3c4352" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#09090d" stopOpacity="0.9" />
          </radialGradient>
        </defs>
        <circle cx="120" cy="120" r="114" fill="none" stroke="rgba(200,206,216,0.16)" strokeWidth="1" />
        <circle cx="120" cy="120" r="108" fill={`url(#bezel-${uid})`} stroke="rgba(245,196,81,0.28)" strokeWidth="1.2" />
        {Array.from({ length: 36 }).map((_, i) => {
          const major = i % 3 === 0;
          return (
            <line
              key={i}
              x1="120"
              y1={major ? 14 : 17}
              x2="120"
              y2={major ? 22 : 21}
              transform={`rotate(${i * 10} 120 120)`}
              stroke={major ? coreLight : 'rgba(200,206,216,0.3)'}
              strokeWidth={major ? 1.5 : 0.9}
            />
          );
        })}
      </svg>

      {/* Layer 1: Rotating copper/titanium coil assembly */}
      <motion.svg
        viewBox="0 0 240 240"
        className="relative h-full w-full drop-shadow-[0_0_20px_rgba(125,211,252,0.45)]"
        animate={reduced ? undefined : { rotate: 360 }}
        transition={{ duration: boosted ? 11 : 36, repeat: Infinity, ease: 'linear' }}
      >
        <circle cx="120" cy="120" r="93" fill="none" stroke={coilColor} strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="14 7" />
        <circle cx="120" cy="120" r="85" fill="none" stroke={coreLight} strokeOpacity="0.32" strokeWidth="1" />

        {/* 10 Electromagnetic coils */}
        {Array.from({ length: 10 }).map((_, i) => {
          const angle = i * 36;
          return (
            <g key={i} transform={`rotate(${angle} 120 120)`}>
              <rect
                x="111"
                y="26"
                width="18"
                height="24"
                rx="3"
                fill="rgba(245,196,81,0.16)"
                stroke={coilColor}
                strokeWidth="1.4"
              />
              <line x1="115" y1="31" x2="125" y2="31" stroke="#f5c451" strokeWidth="1.3" strokeOpacity="0.7" />
              <line x1="115" y1="38" x2="125" y2="38" stroke="#f5c451" strokeWidth="1.3" strokeOpacity="0.7" />
              <line x1="115" y1="45" x2="125" y2="45" stroke="#f5c451" strokeWidth="1.3" strokeOpacity="0.7" />
              <line x1="120" y1="50" x2="120" y2="66" stroke={coreLight} strokeWidth="2" strokeOpacity="0.8" />
              <circle cx="120" cy="60" r="2.2" fill={coreLight} />
            </g>
          );
        })}

        {/* Inner magnetic containment ring */}
        <circle cx="120" cy="120" r="64" fill="none" stroke={coreMid} strokeWidth="2.4" strokeOpacity="0.9" />
      </motion.svg>

      {/* Layer 2: Counter-rotating calibration ring & triangular prism */}
      <motion.svg
        viewBox="0 0 240 240"
        className="pointer-events-none absolute inset-0 h-full w-full"
        animate={reduced ? undefined : { rotate: -360 }}
        transition={{ duration: boosted ? 7 : 22, repeat: Infinity, ease: 'linear' }}
      >
        <circle cx="120" cy="120" r="54" fill="none" stroke="rgba(229,19,43,0.6)" strokeWidth="1.1" strokeDasharray="5 8" />
        <circle cx="120" cy="120" r="46" fill="none" stroke="rgba(245,196,81,0.5)" strokeWidth="0.9" strokeDasharray="18 6" />
        {variant !== 'mk1' && (
          <g>
            <polygon
              points="120,74 160,143 80,143"
              fill="rgba(125,211,252,0.08)"
              stroke={coreLight}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <polygon
              points="120,86 149,137 91,137"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1"
              strokeOpacity="0.7"
              strokeLinejoin="round"
            />
          </g>
        )}
        {variant === 'mk1' && (
          <circle cx="120" cy="120" r="38" fill="none" stroke="#fde68a" strokeWidth="2.5" strokeDasharray="10 6" />
        )}
      </motion.svg>

      {/* Layer 3: Expanding energy pulse rings */}
      {!reduced && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-[26%] rounded-full border"
          style={{ borderColor: coreLight }}
          animate={{ scale: boosted ? [0.9, 1.45] : [0.95, 1.25], opacity: [0.55, 0] }}
          transition={{ duration: boosted ? 1.15 : 2.8, repeat: Infinity, ease: 'easeOut' }}
        />
      )}

      {/* Layer 4: Pulsing plasma heart */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute h-[26%] w-[26%] rounded-full"
        style={{
          background: `radial-gradient(circle, #ffffff 0%, ${coreLight} 40%, ${coreMid} 74%, transparent 100%)`,
          boxShadow: boosted
            ? `0 0 42px ${coreLight}, 0 0 90px ${coreMid}, 0 0 120px rgba(245,196,81,0.4)`
            : `0 0 26px ${coreLight}, 0 0 54px ${coreMid}88`,
        }}
        animate={
          reduced
            ? undefined
            : {
                scale: boosted ? [1, 1.2, 1] : [0.95, 1.06, 0.95],
                opacity: [0.88, 1, 0.88],
              }
        }
        transition={{ duration: boosted ? 0.95 : 2.5, repeat: Infinity, ease: 'easeInOut' }}
      />
    </motion.button>
  );
}
