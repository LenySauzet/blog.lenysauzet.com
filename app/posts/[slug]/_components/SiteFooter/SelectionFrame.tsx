'use client';

import {
  animate,
  motion,
  motionValue,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';

import { rubberBand } from '@/lib/springs';
import { cn } from '@/lib/utils';

const STRETCH = 40;
const RETURN = { type: 'spring', stiffness: 380, damping: 20 } as const;
const EASED = { duration: 0.2, ease: [0.22, 0.61, 0.36, 1] } as const;

type Side = 'left' | 'top' | 'right' | 'bottom';
type Edges = Record<Side, MotionValue<number>>;

interface Corner {
  x: Side;
  y: Side;
  className: string;
}

const CORNERS: Corner[] = [
  { x: 'left', y: 'top', className: 'top-0 left-0 -translate-1/2' },
  { x: 'right', y: 'top', className: 'top-0 right-0 translate-x-1/2 -translate-y-1/2' },
  { x: 'right', y: 'bottom', className: 'right-0 bottom-0 translate-1/2' },
  { x: 'left', y: 'bottom', className: 'bottom-0 left-0 -translate-x-1/2 translate-y-1/2' },
];

const SIDES: Side[] = ['left', 'top', 'right', 'bottom'];

interface HandleProps {
  corner: Corner;
  edges: Edges;
  onGrab: () => void;
  onLetGo: () => void;
}

function Handle({ corner, edges, onGrab, onLetGo }: HandleProps) {
  const grabbedAt = useRef<{ x: number; y: number } | null>(null);
  const x = edges[corner.x];
  const y = edges[corner.y];

  const grab = (event: PointerEvent<HTMLSpanElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    grabbedAt.current = { x: event.clientX - x.get(), y: event.clientY - y.get() };
    onGrab();
  };

  const pull = (event: PointerEvent<HTMLSpanElement>) => {
    const from = grabbedAt.current;
    if (!from) return;
    x.set(rubberBand(event.clientX - from.x, STRETCH));
    y.set(rubberBand(event.clientY - from.y, STRETCH));
  };

  const letGo = () => {
    if (!grabbedAt.current) return;
    grabbedAt.current = null;
    onLetGo();
  };

  return (
    <motion.span
      aria-hidden
      onPointerDown={grab}
      onPointerMove={pull}
      onPointerUp={letGo}
      onPointerCancel={letGo}
      style={{ x, y }}
      className={cn(
        'absolute z-10 grid size-6 cursor-grab touch-none place-items-center active:cursor-grabbing',
        corner.className
      )}
    >
      <span className="size-2 border border-primary bg-background" />
    </motion.span>
  );
}

export function SelectionFrame({ children, className }: { children: ReactNode; className?: string }) {
  const reducedMotion = useReducedMotion();
  const frame = useRef<HTMLDivElement>(null);
  const padding = useRef({ left: 0, top: 0, right: 0, bottom: 0 });
  const width = useMotionValue(0);
  const height = useMotionValue(0);
  const [edges] = useState<Edges>(() => ({
    left: motionValue(0),
    top: motionValue(0),
    right: motionValue(0),
    bottom: motionValue(0),
  }));
  const { left, top, right, bottom } = edges;

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const measured = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const style = getComputedStyle(element);
      padding.current = {
        left: parseFloat(style.paddingLeft),
        top: parseFloat(style.paddingTop),
        right: parseFloat(style.paddingRight),
        bottom: parseFloat(style.paddingBottom),
      };
      width.set(entry.borderBoxSize[0]?.inlineSize ?? element.offsetWidth);
      height.set(entry.borderBoxSize[0]?.blockSize ?? element.offsetHeight);
    });
    measured.observe(element);
    return () => measured.disconnect();
  }, [width, height]);

  const grab = () => {
    for (const side of SIDES) edges[side].stop();
  };

  const letGo = () => {
    for (const side of SIDES) animate(edges[side], 0, reducedMotion ? EASED : RETURN);
  };

  const hatch = useMotionTemplate`inset(calc(${STRETCH}px + ${top}px) calc(${STRETCH}px - ${right}px) calc(${STRETCH}px - ${bottom}px) calc(${STRETCH}px + ${left}px))`;
  const outline = useTransform(
    [width, height, left, top, right, bottom],
    ([w = 0, h = 0, l = 0, t = 0, r = 0, b = 0]: number[]) =>
      `M ${l + 0.5} ${t + 0.5} H ${w + r - 0.5} V ${h + b - 0.5} H ${l + 0.5} Z`
  );
  const clip = useTransform([left, top, right, bottom], ([l = 0, t = 0, r = 0, b = 0]: number[]) => {
    if (!l && !t && !r && !b) return 'none';
    const inner = padding.current;
    return `inset(${t - inner.top}px ${-r - inner.right}px ${-b - inner.bottom}px ${l - inner.left}px)`;
  });

  return (
    <div ref={frame} className={cn('relative px-6 py-4 sm:px-9 sm:py-5', className)}>
      <motion.div aria-hidden style={{ clipPath: hatch }} className="absolute -inset-10 bg-background" />
      <motion.div aria-hidden style={{ clipPath: hatch }} className="hatch absolute -inset-10 opacity-60" />
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
        <motion.path d={outline} fill="none" strokeWidth={1} className="stroke-primary/70" />
      </svg>
      {CORNERS.map((corner) => (
        <Handle key={`${corner.x}-${corner.y}`} corner={corner} edges={edges} onGrab={grab} onLetGo={letGo} />
      ))}
      <motion.div style={{ clipPath: clip }} className="relative">
        {children}
      </motion.div>
    </div>
  );
}
