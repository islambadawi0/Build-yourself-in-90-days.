export type MaterialId = 'mechanical' | 'rubber' | 'taut' | 'viscous' | 'fluid';

export interface MaterialConfig {
  id: MaterialId;
  omega: number;
  zeta: number;
  labelEn: string;
  labelAr: string;
}

export const MATERIALS: Record<MaterialId, MaterialConfig> = {
  mechanical: {
    id: 'mechanical',
    omega: 38,
    zeta: 0.62,
    labelEn: 'Mechanical',
    labelAr: 'ميكانيكي',
  },
  rubber: {
    id: 'rubber',
    omega: 18,
    zeta: 0.30,
    labelEn: 'Rubber',
    labelAr: 'مطاطي',
  },
  taut: {
    id: 'taut',
    omega: 34,
    zeta: 0.085,
    labelEn: 'Taut',
    labelAr: 'مشدود',
  },
  viscous: {
    id: 'viscous',
    omega: 13,
    zeta: 0.48,
    labelEn: 'Viscous',
    labelAr: 'لزج',
  },
  fluid: {
    id: 'fluid',
    omega: 11,
    zeta: 0.32,
    labelEn: 'Fluid',
    labelAr: 'مائع',
  },
};

export interface SpringOptions {
  value?: number;
  target?: number;
  velocity?: number;
  omega?: number;
  zeta?: number;
  restThreshold?: number;
  velocityThreshold?: number;
}

/**
 * Analytical 2nd-order damped harmonic oscillator.
 * Closed-form solution ensures identical motion regardless of display refresh rate
 * and preserves instantaneous velocity whenever targets change mid-flight.
 */
export class Spring {
  value: number;
  target: number;
  velocity: number;
  omega: number;
  zeta: number;
  restThreshold: number;
  velocityThreshold: number;

  constructor(opts: SpringOptions = {}) {
    const initial = opts.value ?? 0;
    this.value = initial;
    this.target = opts.target ?? initial;
    this.velocity = opts.velocity ?? 0;
    this.omega = opts.omega ?? MATERIALS.rubber.omega;
    this.zeta = opts.zeta ?? MATERIALS.rubber.zeta;
    this.restThreshold = opts.restThreshold ?? 0.0008;
    this.velocityThreshold = opts.velocityThreshold ?? 0.003;
  }

  setTarget(nextTarget: number): void {
    this.target = nextTarget;
  }

  impulse(deltaVelocity: number): void {
    this.velocity += deltaVelocity;
  }

  snap(val: number): void {
    this.value = val;
    this.target = val;
    this.velocity = 0;
  }

  isSettled(): boolean {
    return (
      Math.abs(this.value - this.target) <= this.restThreshold &&
      Math.abs(this.velocity) <= this.velocityThreshold
    );
  }

  step(dt: number): number {
    if (dt <= 0) return this.value;
    // Clamp extreme tab-switch deltas safely without distorting physics pacing
    const h = Math.min(dt, 0.05);
    const x0 = this.value - this.target;
    const v0 = this.velocity;
    const w = this.omega;
    const z = this.zeta;

    if (Math.abs(x0) <= this.restThreshold && Math.abs(v0) <= this.velocityThreshold) {
      this.value = this.target;
      this.velocity = 0;
      return this.value;
    }

    let x: number;
    let v: number;

    if (z < 1 - 1e-4) {
      // Underdamped
      const wd = w * Math.sqrt(1 - z * z);
      const env = Math.exp(-z * w * h);
      const A = x0;
      const B = (v0 + z * w * x0) / wd;
      const cos = Math.cos(wd * h);
      const sin = Math.sin(wd * h);
      x = env * (A * cos + B * sin);
      v = env * ((-z * w * A + wd * B) * cos + (-z * w * B - wd * A) * sin);
    } else if (z <= 1 + 1e-4) {
      // Critically damped
      const env = Math.exp(-w * h);
      const A = x0;
      const B = v0 + w * x0;
      x = env * (A + B * h);
      v = env * (B - w * (A + B * h));
    } else {
      // Overdamped
      const root = w * Math.sqrt(z * z - 1);
      const r1 = -z * w + root;
      const r2 = -z * w - root;
      const c2 = (v0 - r1 * x0) / (r2 - r1);
      const c1 = x0 - c2;
      const e1 = Math.exp(r1 * h);
      const e2 = Math.exp(r2 * h);
      x = c1 * e1 + c2 * e2;
      v = c1 * r1 * e1 + c2 * r2 * e2;
    }

    this.value = this.target + x;
    this.velocity = v;

    if (this.isSettled()) {
      this.value = this.target;
      this.velocity = 0;
    }

    return this.value;
  }
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function easeOutCubic(t: number): number {
  const u = clamp(t, 0, 1);
  return 1 - Math.pow(1 - u, 3);
}

export function easeInOutQuint(t: number): number {
  const u = clamp(t, 0, 1);
  return u < 0.5 ? 16 * u * u * u * u * u : 1 - Math.pow(-2 * u + 2, 5) / 2;
}

/**
 * Exact area/volume conservation outside rotation: sx * sy === 1.
 */
export function squash(s: number): { sx: number; sy: number } {
  const clamped = clamp(s, -0.55, 0.55);
  return {
    sx: Math.exp(clamped),
    sy: Math.exp(-clamped),
  };
}

interface VelocitySample {
  x: number;
  y: number;
  t: number;
}

export class VelocityTracker {
  private samples: VelocitySample[] = [];
  private readonly windowMs = 95;

  reset(x = 0, y = 0, t = performance.now()): void {
    this.samples = [{ x, y, t }];
  }

  push(x: number, y: number, t = performance.now()): void {
    this.samples.push({ x, y, t });
    const cutoff = t - this.windowMs;
    while (this.samples.length > 2 && this.samples[0].t < cutoff) {
      this.samples.shift();
    }
  }

  velocity(): { vx: number; vy: number } {
    if (this.samples.length < 2) return { vx: 0, vy: 0 };
    const first = this.samples[0];
    const last = this.samples[this.samples.length - 1];
    const dt = (last.t - first.t) / 1000;
    if (dt < 0.004) return { vx: 0, vy: 0 };
    return {
      vx: (last.x - first.x) / dt,
      vy: (last.y - first.y) / dt,
    };
  }
}

/**
 * Apple WWDC exponential-decay momentum projection:
 * projects resting displacement from release velocity (px/s).
 */
export function projectMomentum(
  initialVelocityPxPerSec: number,
  decelerationRate = 0.996
): number {
  return ((initialVelocityPxPerSec / 1000) * decelerationRate) / (1 - decelerationRate);
}

/**
 * Progressive soft boundary rubber-banding resistance.
 */
export function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  if (dimension <= 0) return 0;
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

/**
 * Convert Apple's intuitive (dampingRatio, responseSeconds) into analytical (omega, zeta).
 */
export function appleSpringParams(dampingRatio = 1.0, response = 0.35): { omega: number; zeta: number } {
  const safeResponse = Math.max(0.05, response);
  return {
    omega: (2 * Math.PI) / safeResponse,
    zeta: clamp(dampingRatio, 0.1, 2.0),
  };
}

export const APPLE_SPRINGS = {
  move: appleSpringParams(1.0, 0.36),
  sheet: appleSpringParams(0.86, 0.34),
  flick: appleSpringParams(0.8, 0.35),
  tabLens: appleSpringParams(0.92, 0.32),
};

