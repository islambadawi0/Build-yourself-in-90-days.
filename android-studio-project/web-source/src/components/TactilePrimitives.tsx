import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Bell, BellOff, Check, ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { APPLE_SPRINGS, MATERIALS, Spring, clamp, easeInOutQuint, squash } from '../moments/physics';
import { sharedSoundEngine } from '../moments/sound';

interface TactileStretchToggleProps {
  checked: boolean;
  onToggle?: () => void;
  size?: 'sm' | 'md';
  label?: string;
}

/**
 * Nonlinear 2nd-order Spring stretch toggle switch (ui-moments rubber kinematics).
 * Trailing edge lags 65ms behind leading edge so the thumb elongates dynamically.
 */
export const TactileStretchToggle: React.FC<TactileStretchToggleProps> = ({
  checked,
  onToggle,
  size = 'md',
  label,
}) => {
  const leadRef = useRef(
    new Spring({ value: checked ? 1 : 0, target: checked ? 1 : 0, ...MATERIALS.rubber, zeta: 0.28 })
  );
  const trailRef = useRef(
    new Spring({ value: checked ? 1 : 0, target: checked ? 1 : 0, ...MATERIALS.rubber, zeta: 0.35 })
  );
  const lagTimerRef = useRef(0);
  const pillRef = useRef<SVGRectElement | null>(null);
  const trackRef = useRef<SVGRectElement | null>(null);
  const prevCheckedRef = useRef(checked);

  useEffect(() => {
    let rafId: number | null = null;
    let last = performance.now();

    if (prevCheckedRef.current !== checked) {
      prevCheckedRef.current = checked;
      const target = checked ? 1 : 0;
      leadRef.current.setTarget(target);
      lagTimerRef.current = 0.065;
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      if (lagTimerRef.current > 0) {
        lagTimerRef.current -= dt;
        if (lagTimerRef.current <= 0) {
          trailRef.current.setTarget(checked ? 1 : 0);
        }
      } else {
        trailRef.current.setTarget(leadRef.current.target);
      }

      leadRef.current.step(dt);
      trailRef.current.step(dt);

      const xL = Math.min(leadRef.current.value, trailRef.current.value);
      const xR = Math.max(leadRef.current.value, trailRef.current.value);
      const span = 22;
      const leftEdge = 3 + xL * span;
      const rightEdge = 3 + 18 + xR * span;
      const stretch = Math.max(0, rightEdge - leftEdge - 18);
      const thickness = clamp(18 - stretch * 0.16, 13, 18);
      const y = 12 - thickness / 2;

      if (pillRef.current) {
        pillRef.current.setAttribute('x', leftEdge.toFixed(2));
        pillRef.current.setAttribute('y', y.toFixed(2));
        pillRef.current.setAttribute('width', Math.max(15, rightEdge - leftEdge).toFixed(2));
        pillRef.current.setAttribute('height', thickness.toFixed(2));
        pillRef.current.setAttribute('rx', (thickness / 2).toFixed(2));
      }
      if (trackRef.current) {
        const mid = (xL + xR) * 0.5;
        trackRef.current.setAttribute(
          'fill',
          mid > 0.5 ? 'var(--accent-primary, #2563eb)' : 'currentColor'
        );
        trackRef.current.setAttribute('fill-opacity', mid > 0.5 ? '1' : '0.18');
      }

      if (!leadRef.current.isSettled() || !trailRef.current.isSettled() || lagTimerRef.current > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [checked]);

  const w = size === 'sm' ? 40 : 46;
  const h = size === 'sm' ? 22 : 24;

  const svg = (
    <svg width={w} height={h} viewBox="0 0 46 24" className="text-slate-600 dark:text-slate-400">
      <rect
        ref={trackRef}
        x="0.5"
        y="0.5"
        width="45"
        height="23"
        rx="11.5"
        fill="currentColor"
        fillOpacity={checked ? 1 : 0.18}
      />
      <rect
        ref={pillRef}
        x={checked ? 25 : 3}
        y="3"
        width="18"
        height="18"
        rx="9"
        fill="#ffffff"
      />
    </svg>
  );

  if (onToggle) {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => {
          sharedSoundEngine.playSnap(!checked);
          onToggle();
        }}
        className="shrink-0 inline-flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)]"
      >
        {svg}
      </button>
    );
  }

  return (
    <span className="shrink-0 inline-flex items-center justify-center" aria-hidden="true">
      {svg}
    </span>
  );
};

interface TactileTideGaugeProps {
  value: number;
  max: number;
  size?: number;
  subLabel?: string;
}

/**
 * Dual-sine fluid waterline gauge with split-polarity contrasting text (ui-moments Tide Progress).
 */
export const TactileTideGauge: React.FC<TactileTideGaugeProps> = ({
  value,
  max,
  size = 92,
  subLabel,
}) => {
  const uid = useId().replace(/:/g, '');
  const pillClipId = `tide-pill-${uid}`;
  const waveClipId = `tide-wave-${uid}`;

  const safeMax = max <= 0 ? 1 : max;
  const ratio = clamp(value / safeMax, 0, 1);

  const levelSpring = useRef(
    new Spring({ value: ratio, target: ratio, ...MATERIALS.fluid, zeta: 0.35 })
  );
  const sloshSpring = useRef(new Spring({ value: 0, target: 0, omega: 14, zeta: 0.16 }));
  const phaseRef = useRef(0);
  const prevRatioRef = useRef(ratio);

  const wavePathClipRef = useRef<SVGPathElement | null>(null);
  const liquidPathRef = useRef<SVGPathElement | null>(null);
  const [displayPct, setDisplayPct] = useState(Math.round(ratio * 100));

  useEffect(() => {
    const delta = ratio - prevRatioRef.current;
    prevRatioRef.current = ratio;
    levelSpring.current.setTarget(ratio);
    if (Math.abs(delta) > 0.005) {
      sloshSpring.current.impulse(clamp(delta * 38, -12, 12));
    }

    let rafId: number | null = null;
    let last = performance.now();
    let activeTicks = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const prevV = levelSpring.current.value;
      levelSpring.current.step(dt);
      sloshSpring.current.step(dt);
      if (Math.abs(levelSpring.current.value - prevV) > 0.001) {
        sloshSpring.current.impulse((levelSpring.current.value - prevV) * 52);
      }

      const moving = !levelSpring.current.isSettled() || !sloshSpring.current.isSettled();
      phaseRef.current += dt * (moving ? 5.2 : 1.6);

      const lvl = clamp(levelSpring.current.value, 0, 1);
      const waterY = 90 - lvl * 80;
      const amp = clamp(
        Math.abs(sloshSpring.current.value) * 2.0 + Math.abs(levelSpring.current.velocity) * 5,
        1.1,
        7.5
      );
      const tilt = clamp(sloshSpring.current.value * 1.8, -5, 5);

      let d = `M 4 ${(waterY - tilt).toFixed(2)}`;
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        const x = 4 + u * 84;
        const y =
          waterY +
          (u - 0.5) * tilt * 1.4 +
          Math.sin(u * Math.PI * 2.3 + phaseRef.current) * amp +
          Math.sin(u * Math.PI * 4.4 - phaseRef.current * 1.3) * (amp * 0.35);
        d += ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
      }
      d += ' L 88 94 L 4 94 Z';

      wavePathClipRef.current?.setAttribute('d', d);
      liquidPathRef.current?.setAttribute('d', d);

      const nextPct = Math.round(lvl * 100);
      setDisplayPct((prev) => (prev !== nextPct ? nextPct : prev));

      activeTicks += 1;
      if (moving || activeTicks < 70) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [ratio]);

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0 select-none"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox="0 0 92 92" aria-hidden="true">
        <defs>
          <clipPath id={pillClipId}>
            <rect x="6" y="6" width="80" height="80" rx="22" />
          </clipPath>
          <clipPath id={waveClipId}>
            <path ref={wavePathClipRef} d="M 4 50 H 88 V 94 H 4 Z" />
          </clipPath>
        </defs>

        <rect
          x="6"
          y="6"
          width="80"
          height="80"
          rx="24"
          className="fill-slate-100/90 dark:fill-[#2C2C2E] stroke-black/[0.06] dark:stroke-white/[0.09]"
          strokeWidth="1.5"
        />

        <g className="text-slate-900 dark:text-slate-100">
          <text
            x="46"
            y={subLabel ? 46 : 52}
            textAnchor="middle"
            fill="currentColor"
            fontSize="18"
            fontWeight="800"
            fontFamily="ui-monospace, monospace"
          >
            {displayPct}%
          </text>
          {subLabel ? (
            <text
              x="46"
              y="62"
              textAnchor="middle"
              fill="currentColor"
              fillOpacity="0.6"
              fontSize="10"
              fontWeight="600"
              fontFamily="ui-monospace, monospace"
            >
              {subLabel}
            </text>
          ) : null}
        </g>

        <g clipPath={`url(#${pillClipId})`}>
          <path ref={liquidPathRef} d="M 4 50 H 88 V 94 H 4 Z" fill="var(--accent-primary, #2563eb)" />
        </g>

        <g clipPath={`url(#${waveClipId})`}>
          <text
            x="46"
            y={subLabel ? 46 : 52}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="18"
            fontWeight="800"
            fontFamily="ui-monospace, monospace"
          >
            {displayPct}%
          </text>
          {subLabel ? (
            <text
              x="46"
              y="62"
              textAnchor="middle"
              fill="#ffffff"
              fillOpacity="0.88"
              fontSize="10"
              fontWeight="600"
              fontFamily="ui-monospace, monospace"
            >
              {subLabel}
            </text>
          ) : null}
        </g>
      </svg>
    </div>
  );
};

interface TactileBounceWrapProps {
  triggerKey: unknown;
  children: React.ReactNode;
  className?: string;
}

/**
 * Volume-conserving rubber squash & spring bounce wrapper (squash(s) = (exp(s), exp(-s))).
 */
export const TactileBounceWrap: React.FC<TactileBounceWrapProps> = ({
  triggerKey,
  children,
  className = '',
}) => {
  const elRef = useRef<HTMLSpanElement | null>(null);
  const squSpring = useRef(
    new Spring({ value: 0, target: 0, ...MATERIALS.rubber, omega: 24, zeta: 0.28 })
  );
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    squSpring.current.impulse(2.6);

    let rafId: number | null = null;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      squSpring.current.step(dt);
      const { sx, sy } = squash(squSpring.current.value);
      if (elRef.current) {
        elRef.current.style.transform = `scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      }
      if (!squSpring.current.isSettled()) {
        rafId = requestAnimationFrame(tick);
      } else {
        if (elRef.current) elRef.current.style.transform = '';
        rafId = null;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [triggerKey]);

  return (
    <span ref={elRef} className={`inline-flex items-center justify-center ${className}`}>
      {children}
    </span>
  );
};

export interface SegmentedTabOption<T extends string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
}

interface TactileSegmentedTabsProps<T extends string> {
  options: Array<SegmentedTabOption<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  variant?: 'accent' | 'glass';
  bare?: boolean;
  className?: string;
}

/**
 * iOS 27 Liquid Glass Segmented Pill Control with Apple spring-gliding lens.
 */
export function TactileSegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'md',
  fullWidth = false,
  variant = 'accent',
  bare = false,
  className = '',
}: TactileSegmentedTabsProps<T>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const xSpring = useRef(new Spring({ value: 0, target: 0, ...APPLE_SPRINGS.tabLens }));
  const wSpring = useRef(new Spring({ value: 0, target: 0, ...APPLE_SPRINGS.move }));
  const mountedRef = useRef(false);

  const measureAndAnimate = (snapImmediate: boolean) => {
    const container = containerRef.current;
    const btn = btnRefs.current[value];
    if (!container || !btn) return;
    const cRect = container.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    const nextX = bRect.left - cRect.left;
    const nextW = bRect.width;

    if (snapImmediate) {
      xSpring.current.snap(nextX);
      wSpring.current.snap(nextW);
      if (pillRef.current) {
        pillRef.current.style.transform = `translate3d(${nextX.toFixed(2)}px, 0, 0)`;
        pillRef.current.style.width = `${nextW.toFixed(2)}px`;
        pillRef.current.style.opacity = nextW > 0 ? '1' : '0';
      }
      return;
    }

    xSpring.current.setTarget(nextX);
    wSpring.current.setTarget(nextW);
  };

  useLayoutEffect(() => {
    const first = !mountedRef.current;
    mountedRef.current = true;
    measureAndAnimate(first);

    let rafId: number | null = null;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      xSpring.current.step(dt);
      wSpring.current.step(dt);

      const speed = Math.abs(xSpring.current.velocity);
      const scaleY = clamp(1 - speed * 0.00018, 0.9, 1);

      if (pillRef.current) {
        pillRef.current.style.transform = `translate3d(${xSpring.current.value.toFixed(2)}px, 0, 0) scaleY(${scaleY.toFixed(3)})`;
        pillRef.current.style.width = `${Math.max(12, wSpring.current.value).toFixed(2)}px`;
        pillRef.current.style.opacity = '1';
      }

      if (!xSpring.current.isSettled() || !wSpring.current.isSettled()) {
        rafId = requestAnimationFrame(tick);
      } else {
        if (pillRef.current) {
          pillRef.current.style.transform = `translate3d(${xSpring.current.value.toFixed(2)}px, 0, 0)`;
        }
        rafId = null;
      }
    };

    if (!first) {
      rafId = requestAnimationFrame(tick);
    }

    const onResize = () => measureAndAnimate(true);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [value, options.length]);

  const isGlass = variant === 'glass';

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`relative rounded-full ${
        bare
          ? 'p-0'
          : isGlass
            ? 'p-1 ios-glass-pill'
            : 'p-1 border border-black/[0.06] dark:border-white/[0.08] bg-slate-200/75 dark:bg-[#2C2C2E]/85'
      } ${
        fullWidth ? 'flex w-full' : 'inline-flex max-w-full overflow-x-auto no-scrollbar'
      } items-center gap-0.5 ${className}`}
    >
      {/* Spring-Gliding Liquid Glass Capsule */}
      <div
        ref={pillRef}
        aria-hidden="true"
        className={`absolute ${bare ? 'top-0 bottom-0' : 'top-1 bottom-1'} left-0 rounded-full pointer-events-none opacity-0 ${
          isGlass
            ? 'bg-white dark:bg-[#3A3A3C] shadow-sm border border-black/[0.06] dark:border-white/[0.16]'
            : 'bg-[var(--accent-primary)] shadow-sm'
        }`}
      />

      {options.map((opt) => {
        const isActive = opt.id === value;
        return (
          <button
            key={opt.id}
            ref={(el) => {
              btnRefs.current[opt.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => {
              if (opt.id !== value) {
                sharedSoundEngine.playTick(1.04);
                onChange(opt.id);
              }
            }}
            className={`ios-pressable relative z-10 ${
              fullWidth ? 'flex-1' : 'shrink-0'
            } ${
              size === 'sm' ? 'min-h-[36px] px-3 py-1.5 text-xs' : 'min-h-[40px] px-3.5 py-1.5 text-xs sm:text-sm'
            } rounded-full font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
              isActive
                ? isGlass
                  ? 'text-slate-900 dark:text-white'
                  : 'text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export interface FloatingTabItem<T extends string> {
  id: T;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface TactileFloatingTabBarProps<T extends string> {
  items: Array<FloatingTabItem<T>>;
  activeId: T;
  onSelect: (id: T) => void;
  ariaLabel: string;
}

/**
 * iOS 27 Floating Liquid Glass Bottom Dock with sliding translucent glass lens.
 */
export function TactileFloatingTabBar<T extends string>({
  items,
  activeId,
  onSelect,
  ariaLabel,
}: TactileFloatingTabBarProps<T>) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const lensRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const xSpring = useRef(new Spring({ value: 0, target: 0, ...APPLE_SPRINGS.tabLens }));
  const wSpring = useRef(new Spring({ value: 0, target: 0, ...APPLE_SPRINGS.move }));
  const mountedRef = useRef(false);

  const measureAndAnimate = (snapImmediate: boolean) => {
    const track = trackRef.current;
    const btn = btnRefs.current[activeId];
    if (!track || !btn) return;
    const tRect = track.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    const nextX = bRect.left - tRect.left;
    const nextW = bRect.width;

    if (snapImmediate) {
      xSpring.current.snap(nextX);
      wSpring.current.snap(nextW);
      if (lensRef.current) {
        lensRef.current.style.transform = `translate3d(${nextX.toFixed(2)}px, 0, 0)`;
        lensRef.current.style.width = `${nextW.toFixed(2)}px`;
        lensRef.current.style.opacity = nextW > 0 ? '1' : '0';
      }
      return;
    }

    xSpring.current.setTarget(nextX);
    wSpring.current.setTarget(nextW);
  };

  useLayoutEffect(() => {
    const first = !mountedRef.current;
    mountedRef.current = true;
    measureAndAnimate(first);

    let rafId: number | null = null;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      xSpring.current.step(dt);
      wSpring.current.step(dt);

      const speed = Math.abs(xSpring.current.velocity);
      const scaleX = clamp(1 + speed * 0.00016, 1, 1.09);

      if (lensRef.current) {
        lensRef.current.style.transform = `translate3d(${xSpring.current.value.toFixed(2)}px, 0, 0) scaleX(${scaleX.toFixed(3)})`;
        lensRef.current.style.width = `${Math.max(24, wSpring.current.value).toFixed(2)}px`;
        lensRef.current.style.opacity = '1';
      }

      if (!xSpring.current.isSettled() || !wSpring.current.isSettled()) {
        rafId = requestAnimationFrame(tick);
      } else {
        if (lensRef.current) {
          lensRef.current.style.transform = `translate3d(${xSpring.current.value.toFixed(2)}px, 0, 0)`;
        }
        rafId = null;
      }
    };

    if (!first) {
      rafId = requestAnimationFrame(tick);
    }

    const onResize = () => measureAndAnimate(true);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [activeId, items.length]);

  return (
    <nav
      aria-label={ariaLabel}
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-3 pb-[max(0.45rem,env(safe-area-inset-bottom))] pointer-events-none"
    >
      <div
        ref={trackRef}
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
        className="pointer-events-auto relative mx-auto max-w-lg ios-glass-pill rounded-[26px] p-1 grid items-center"
      >
        {/* Sliding Liquid Glass Pill Lens */}
        <div
          ref={lensRef}
          aria-hidden="true"
          className="absolute top-1 bottom-1 left-0 rounded-[21px] bg-[var(--accent-soft)] border border-[var(--accent-border)]/45 shadow-sm pointer-events-none opacity-0"
        />

        {items.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeId === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                btnRefs.current[tab.id] = el;
              }}
              type="button"
              onClick={() => {
                sharedSoundEngine.playTick(isActive ? 0.92 : 1.08);
                onSelect(tab.id);
              }}
              className={`ios-pressable relative z-10 min-h-[44px] py-1 flex flex-col items-center justify-center gap-0.5 rounded-[21px] transition-colors whitespace-nowrap shrink-0 px-0.5 ${
                isActive
                  ? 'text-[var(--accent-text)]'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <TactileBounceWrap triggerKey={isActive ? 'active' : 'idle'}>
                <Icon className="w-[18px] h-[18px]" />
              </TactileBounceWrap>
              <span className="text-[10px] font-semibold tracking-tight leading-none">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

interface TactileOdometerProps {
  value: number;
  minDigits?: number;
  className?: string;
}

const OdometerDigit: React.FC<{ digit: number }> = ({ digit }) => {
  const springRef = useRef(
    new Spring({ value: digit, target: digit, ...MATERIALS.mechanical, omega: 30, zeta: 0.56 })
  );
  const stripRef = useRef<HTMLSpanElement | null>(null);
  const prevDigit = useRef(digit);

  useEffect(() => {
    if (prevDigit.current === digit) return;
    prevDigit.current = digit;
    springRef.current.setTarget(digit);

    let rafId: number | null = null;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      springRef.current.step(dt);
      if (stripRef.current) {
        stripRef.current.style.transform = `translate3d(0, ${(-springRef.current.value * 1.15).toFixed(4)}em, 0)`;
      }
      if (!springRef.current.isSettled()) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [digit]);

  return (
    <span
      className="inline-block overflow-hidden relative align-top"
      style={{ height: '1.15em', width: '0.62em' }}
    >
      <span
        ref={stripRef}
        className="flex flex-col items-center leading-none"
        style={{ transform: `translate3d(0, ${(-digit * 1.15).toFixed(4)}em, 0)` }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span
            key={n}
            className="flex items-center justify-center w-full"
            style={{ height: '1.15em' }}
          >
            {n}
          </span>
        ))}
      </span>
    </span>
  );
};

/**
 * Mechanical drum odometer display (ui-moments Odometer kinematics).
 */
export const TactileOdometer: React.FC<TactileOdometerProps> = ({
  value,
  minDigits = 1,
  className = '',
}) => {
  const formatted = Math.max(0, Math.round(value)).toString().padStart(minDigits, '0');
  return (
    <span dir="ltr" className={`inline-flex items-center font-mono tabular-nums ${className}`}>
      {formatted.split('').map((ch, idx) => (
        <OdometerDigit key={`${formatted.length}-${idx}`} digit={Number(ch) || 0} />
      ))}
    </span>
  );
};

interface TactileCheckItemProps {
  checked: boolean;
  label: string;
  subLabel?: string;
  onToggle: () => void;
  rightAction?: React.ReactNode;
}

/**
 * Tactile checklist item with rubber checkbox bounce and animated strike-through sweep (ui-moments Checklist).
 */
export const TactileCheckItem: React.FC<TactileCheckItemProps> = ({
  checked,
  label,
  subLabel,
  onToggle,
  rightAction,
}) => {
  const strikeSpring = useRef(
    new Spring({ value: checked ? 1 : 0, target: checked ? 1 : 0, ...MATERIALS.taut, omega: 34, zeta: 0.48 })
  );
  const strikeRef = useRef<HTMLSpanElement | null>(null);
  const firstRef = useRef(true);

  useEffect(() => {
    if (firstRef.current) {
      firstRef.current = false;
      if (strikeRef.current) {
        strikeRef.current.style.transform = `scaleX(${checked ? 1 : 0})`;
      }
      return;
    }

    strikeSpring.current.setTarget(checked ? 1 : 0);
    let rafId: number | null = null;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      strikeSpring.current.step(dt);
      const v = clamp(strikeSpring.current.value, 0, 1.06);
      if (strikeRef.current) {
        strikeRef.current.style.transform = `scaleX(${v.toFixed(3)})`;
      }
      if (!strikeSpring.current.isSettled()) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [checked]);

  return (
    <li className="py-2.5 flex items-center justify-between gap-2">
      <button
        type="button"
        onClick={() => {
          sharedSoundEngine.playSnap(!checked);
          onToggle();
        }}
        className="flex-1 min-h-[44px] flex items-center gap-3 text-start min-w-0"
      >
        <TactileBounceWrap triggerKey={checked}>
          <span
            className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
              checked
                ? 'bg-[var(--accent-primary)] text-white shadow-sm'
                : 'bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.14] dark:border-white/[0.18] text-transparent'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
          </span>
        </TactileBounceWrap>
        <div className="min-w-0 flex-1">
          <span className="relative inline-block max-w-full">
            <span
              className={`text-sm leading-snug transition-colors ${
                checked
                  ? 'text-slate-400 dark:text-slate-500'
                  : 'text-slate-800 dark:text-slate-100'
              }`}
            >
              {label}
            </span>
            <span
              ref={strikeRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 h-[1.5px] bg-slate-400 dark:bg-slate-500 origin-center"
              style={{ transform: `scaleX(${checked ? 1 : 0})` }}
            />
          </span>
          {subLabel ? (
            <span className="text-xs text-slate-500 tabular-nums block mt-0.5">{subLabel}</span>
          ) : null}
        </div>
      </button>
      {rightAction}
    </li>
  );
};

interface TactileRippleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  soundMode?: 'tick' | 'snap' | 'bloop' | 'squash';
}

/**
 * Button with nonlinear quartic ripple wave + volume-conserving squash impact (ui-moments Ripple Pad + Jelly Pad).
 */
export const TactileRippleButton: React.FC<TactileRippleButtonProps> = ({
  soundMode = 'bloop',
  onClick,
  className = '',
  children,
  ...rest
}) => {
  const [ripple, setRipple] = useState<{ id: number; x: number; y: number } | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const squSpring = useRef(
    new Spring({ value: 0, target: 0, ...MATERIALS.rubber, omega: 24, zeta: 0.28 })
  );

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (soundMode === 'tick') sharedSoundEngine.playTick(1.05);
    else if (soundMode === 'snap') sharedSoundEngine.playSnap(true);
    else if (soundMode === 'squash') sharedSoundEngine.playSquash(0.75);
    else sharedSoundEngine.playBloop(360);

    const rect = e.currentTarget.getBoundingClientRect();
    setRipple({
      id: Date.now(),
      x: e.clientX ? e.clientX - rect.left : rect.width / 2,
      y: e.clientY ? e.clientY - rect.top : rect.height / 2,
    });

    squSpring.current.impulse(-2.2);
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      squSpring.current.step(dt);
      const { sx, sy } = squash(squSpring.current.value);
      if (btnRef.current) {
        btnRef.current.style.transform = `scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      }
      if (!squSpring.current.isSettled()) {
        requestAnimationFrame(tick);
      } else if (btnRef.current) {
        btnRef.current.style.transform = '';
      }
    };
    requestAnimationFrame(tick);

    onClick?.(e);
  };

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={handleClick}
      className={`relative overflow-hidden ${className}`}
      {...rest}
    >
      {ripple ? (
        <span
          key={ripple.id}
          aria-hidden="true"
          onAnimationEnd={() => setRipple(null)}
          className="pointer-events-none absolute rounded-full bg-current opacity-20 animate-tactile-ripple"
          style={{
            left: ripple.x,
            top: ripple.y,
            width: 14,
            height: 14,
            marginLeft: -7,
            marginTop: -7,
          }}
        />
      ) : null}
      {children}
    </button>
  );
};

interface TactileSquashPlayButtonProps {
  isPlaying: boolean;
  onToggle: () => void;
  playLabel: string;
  pauseLabel: string;
  className?: string;
}

/**
 * Play/Pause button with rubber pillow squash-and-stretch morph (ui-moments Squash Play).
 */
export const TactileSquashPlayButton: React.FC<TactileSquashPlayButtonProps> = ({
  isPlaying,
  onToggle,
  playLabel,
  pauseLabel,
  className = '',
}) => {
  return (
    <TactileRippleButton
      soundMode="squash"
      onClick={onToggle}
      className={className}
    >
      <TactileBounceWrap triggerKey={isPlaying}>
        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
      </TactileBounceWrap>
      <span>{isPlaying ? pauseLabel : playLabel}</span>
    </TactileRippleButton>
  );
};

interface TactileBellButtonProps {
  enabled: boolean;
  onToggle: () => void;
  ariaLabel: string;
}

/**
 * Harmonic swing-spring audio bell toggle button (ui-moments Bell Toggle).
 */
export const TactileBellButton: React.FC<TactileBellButtonProps> = ({
  enabled,
  onToggle,
  ariaLabel,
}) => {
  const iconRef = useRef<HTMLSpanElement | null>(null);
  const swingSpring = useRef(
    new Spring({ value: 0, target: 0, ...MATERIALS.taut, omega: 30, zeta: 0.14 })
  );

  const handleClick = () => {
    onToggle();
    swingSpring.current.impulse(28);
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      swingSpring.current.step(dt);
      if (iconRef.current) {
        iconRef.current.style.transform = `rotate(${(swingSpring.current.value * 10).toFixed(2)}deg)`;
      }
      if (!swingSpring.current.isSettled()) {
        requestAnimationFrame(tick);
      } else if (iconRef.current) {
        iconRef.current.style.transform = '';
      }
    };
    requestAnimationFrame(tick);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel}
      aria-pressed={enabled}
      title={ariaLabel}
      className={`ios-pressable min-h-[40px] min-w-[40px] px-2 rounded-full border inline-flex items-center justify-center transition-colors shrink-0 ${
        enabled
          ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
          : 'border-black/[0.06] dark:border-white/[0.1] bg-white/80 dark:bg-[#2C2C2E]/85 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
      }`}
    >
      <span ref={iconRef} className="inline-flex origin-top">
        {enabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
      </span>
    </button>
  );
};

interface TactileSlideDotsProps {
  count: number;
  activeIndex: number;
  onSelect: (idx: number) => void;
}

/**
 * Elastic worm-dots pagination bar (ui-moments Worm Dots).
 */
export const TactileSlideDots: React.FC<TactileSlideDotsProps> = ({
  count,
  activeIndex,
  onSelect,
}) => {
  return (
    <div className="flex items-center gap-1.5" role="tablist">
      {Array.from({ length: count }, (_, idx) => {
        const active = idx === activeIndex;
        return (
          <button
            key={idx}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={`Slide ${idx + 1}`}
            onClick={() => {
              sharedSoundEngine.playTick(0.95 + idx * 0.04);
              onSelect(idx);
            }}
            className="p-1 flex items-center justify-center focus:outline-none"
          >
            <span
              className={`block h-2 rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1.25,0.36,1)] ${
                active
                  ? 'w-6 bg-[var(--accent-primary)]'
                  : 'w-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
};

interface TactileSwipeConfirmProps {
  isAr: boolean;
  label: string;
  confirmLabel: string;
  onConfirm: () => void;
}

/**
 * Quintic drag-to-confirm control with elastic spring-back (ui-moments Swipe Confirm)
 * to prevent accidental destructive resets while remaining keyboard/tap accessible.
 */
export const TactileSwipeConfirm: React.FC<TactileSwipeConfirmProps> = ({
  isAr,
  label,
  confirmLabel,
  onConfirm,
}) => {
  const [armed, setArmed] = useState(false);
  const [progress, setProgress] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const springRef = useRef(
    new Spring({ value: 0, target: 0, ...MATERIALS.rubber, omega: 22, zeta: 0.36 })
  );
  const draggingRef = useRef(false);
  const startXRef = useRef(0);

  const animateBack = (from: number) => {
    springRef.current.snap(from);
    springRef.current.setTarget(0);
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      springRef.current.step(dt);
      setProgress(clamp(springRef.current.value, 0, 1));
      if (!springRef.current.isSettled()) {
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
  };

  if (!armed) {
    return (
      <button
        type="button"
        onClick={() => {
          sharedSoundEngine.playTick(0.9);
          setArmed(true);
        }}
        className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 inline-flex items-center gap-1.5"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div
        ref={trackRef}
        dir="ltr"
        onPointerDown={(e) => {
          draggingRef.current = true;
          startXRef.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current || !trackRef.current) return;
          const maxSpan = Math.max(120, trackRef.current.clientWidth - 44);
          const raw = clamp((e.clientX - startXRef.current) / maxSpan, 0, 1);
          setProgress(raw);
        }}
        onPointerUp={() => {
          if (!draggingRef.current) return;
          draggingRef.current = false;
          if (progress >= 0.78) {
            sharedSoundEngine.playSnap(false);
            onConfirm();
            setArmed(false);
            setProgress(0);
          } else {
            animateBack(progress);
          }
        }}
        className="relative w-52 h-11 rounded-xl bg-rose-500/15 border border-rose-500/40 select-none overflow-hidden touch-none flex items-center px-1"
      >
        <div
          className="absolute inset-y-0 left-0 bg-rose-600/25 pointer-events-none"
          style={{ width: `${Math.round(easeInOutQuint(progress) * 100)}%` }}
        />
        <span className="w-full text-center text-[11px] font-semibold text-rose-600 dark:text-rose-300 pointer-events-none px-8">
          {confirmLabel}
        </span>
        <button
          type="button"
          onClick={() => {
            sharedSoundEngine.playSnap(false);
            onConfirm();
            setArmed(false);
            setProgress(0);
          }}
          aria-label={confirmLabel}
          className="relative z-10 w-9 h-9 rounded-lg bg-rose-600 text-white flex items-center justify-center shadow-sm cursor-grab active:cursor-grabbing"
          style={{
            transform: `translate3d(${(progress * 156).toFixed(1)}px, 0, 0)`,
          }}
        >
          {isAr ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4 rotate-180" />}
        </button>
      </div>

      <button
        type="button"
        onClick={() => {
          setArmed(false);
          setProgress(0);
        }}
        className="ios-pressable min-h-[40px] px-3.5 py-1.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-xs font-semibold text-slate-700 dark:text-slate-300"
      >
        {isAr ? 'إلغاء' : 'Cancel'}
      </button>
    </div>
  );
};

interface IosPageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode;
}

/**
 * iOS 27 Large Title Navigation Header — replaces boxy title cards with authentic Apple spatial hierarchy.
 */
export const IosPageHeader: React.FC<IosPageHeaderProps> = ({
  eyebrow,
  title,
  subtitle,
  trailing,
}) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 px-1 pt-1">
    <div className="space-y-1 min-w-0">
      {eyebrow ? (
        <p className="text-xs font-semibold text-[var(--accent-text)] tabular-nums">{eyebrow}</p>
      ) : null}
      <h1 className="text-2xl sm:text-[30px] font-extrabold text-slate-900 dark:text-white font-display tracking-tight leading-tight">
        {title}
      </h1>
      {subtitle ? (
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          {subtitle}
        </p>
      ) : null}
    </div>
    {trailing ? <div className="shrink-0">{trailing}</div> : null}
  </div>
);

interface IosConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * iOS 27 Liquid Glass Confirmation Modal — replaces window.confirm cleanly for all mutating/destructive operations.
 */
export const IosConfirmDialog: React.FC<IosConfirmDialogProps> = ({
  isOpen,
  title,
  description,
  confirmLabel,
  cancelLabel,
  destructive = false,
  busy = false,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-ios-enter"
    >
      <div className="w-full max-w-sm ios-glass rounded-[28px] p-6 space-y-4 shadow-2xl">
        <div className="space-y-1.5 text-center">
          <h3
            id="ios-confirm-title"
            className="text-lg font-extrabold text-slate-900 dark:text-white font-display"
          >
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {description}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="ios-pressable flex-1 min-h-[44px] px-4 py-2.5 rounded-full bg-black/[0.06] dark:bg-white/[0.1] hover:bg-black/[0.1] dark:hover:bg-white/[0.16] text-xs font-semibold text-slate-800 dark:text-slate-100 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`ios-pressable flex-1 min-h-[44px] px-4 py-2.5 rounded-full text-xs font-semibold text-white shadow-sm disabled:opacity-50 ${
              destructive
                ? 'bg-rose-600 hover:bg-rose-500'
                : 'bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
