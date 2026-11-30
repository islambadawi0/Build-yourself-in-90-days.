import React, { useEffect, useRef } from 'react';
import { APPLE_SPRINGS, Spring, VelocityTracker, projectMomentum, rubberband } from '../moments/physics';
import { sharedSoundEngine } from '../moments/sound';

// Module-level pointer ownership ensures nested swipe containers (e.g., sub-tabs inside main tabs,
// or quote cards inside sub-tabs) never fight or double-fire on a single gesture.
const activeSwipeOwners = new Map<number, symbol>();

function isInteractiveTarget(el: HTMLElement | null): boolean {
  if (!el) return false;
  return Boolean(
    el.closest(
      'input, textarea, select, [role="slider"], [contenteditable="true"], [data-no-swipe="true"]'
    )
  );
}

function isInsideHorizontalScroller(el: HTMLElement | null, boundary: HTMLElement | null): boolean {
  let curr: HTMLElement | null = el;
  while (curr && curr !== boundary) {
    const style = window.getComputedStyle(curr);
    const overflowX = style.overflowX;
    if (
      (overflowX === 'auto' || overflowX === 'scroll') &&
      curr.scrollWidth > curr.clientWidth + 4
    ) {
      return true;
    }
    curr = curr.parentElement;
  }
  return false;
}

interface TactileSwipePagerProps {
  isRtl: boolean;
  canGoPrev: boolean;
  canGoNext: boolean;
  onGoPrev: () => void;
  onGoNext: () => void;
  /**
   * When true (nested sub-tab or inner card), swiping past the first/last edge yields
   * to the parent TactileSwipePager so outer tabs still respond naturally.
   */
  allowEdgeBubble?: boolean;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const TactileSwipePager: React.FC<TactileSwipePagerProps> = ({
  isRtl,
  canGoPrev,
  canGoNext,
  onGoPrev,
  onGoNext,
  allowEdgeBubble = false,
  disabled = false,
  className = '',
  children,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const instanceIdRef = useRef<symbol>(Symbol('swipe-pager'));
  const xSpring = useRef(new Spring({ value: 0, target: 0, ...APPLE_SPRINGS.flick }));
  const trackerRef = useRef(new VelocityTracker());
  const rafRef = useRef<number | null>(null);
  const suppressClickUntilRef = useRef(0);

  const gestureRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    lastDx: number;
    axis: 'none' | 'horizontal' | 'vertical' | 'bubbled';
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastDx: 0,
    axis: 'none',
  });

  const stopAnim = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const applyVisualOffset = (x: number) => {
    const el = containerRef.current;
    if (!el) return;
    if (Math.abs(x) < 0.25) {
      el.style.transform = '';
      el.style.opacity = '';
      return;
    }
    el.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
    el.style.opacity = Math.max(0.84, 1 - Math.abs(x) / 560).toFixed(3);
  };

  const springBackToRest = (initialVx = 0) => {
    stopAnim();
    xSpring.current.setTarget(0);
    if (initialVx !== 0) {
      xSpring.current.velocity = initialVx;
    }
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      xSpring.current.step(dt);
      applyVisualOffset(xSpring.current.value);

      if (!xSpring.current.isSettled()) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        applyVisualOffset(0);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      stopAnim();
      for (const [pid, owner] of activeSwipeOwners.entries()) {
        if (owner === instanceIdRef.current) {
          activeSwipeOwners.delete(pid);
        }
      }
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const target = e.target as HTMLElement | null;
    if (isInteractiveTarget(target)) return;
    if (isInsideHorizontalScroller(target, containerRef.current)) return;

    stopAnim();
    gestureRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastDx: 0,
      axis: 'none',
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (!g.active || g.pointerId !== e.pointerId) return;

    const existingOwner = activeSwipeOwners.get(e.pointerId);
    if (existingOwner && existingOwner !== instanceIdRef.current) {
      g.active = false;
      g.axis = 'bubbled';
      return;
    }

    if (g.axis === 'vertical' || g.axis === 'bubbled') return;

    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;

    if (g.axis === 'none') {
      if (Math.hypot(dx, dy) < 10) return;

      if (Math.abs(dy) >= Math.abs(dx) * 1.1) {
        g.axis = 'vertical';
        return;
      }

      // In RTL, tab 0 is on the right and next tab sits to the left, so dragging rightward (dx > 0) reveals next.
      // In LTR, tab 0 is on the left and next tab sits to the right, so dragging leftward (dx < 0) reveals next.
      const step: -1 | 1 = isRtl ? (dx > 0 ? 1 : -1) : dx < 0 ? 1 : -1;
      const canHandle = step === 1 ? canGoNext : canGoPrev;

      if (!canHandle && allowEdgeBubble) {
        g.axis = 'bubbled';
        g.active = false;
        return;
      }

      activeSwipeOwners.set(e.pointerId, instanceIdRef.current);
      g.axis = 'horizontal';
      trackerRef.current.reset(e.clientX, 0, performance.now());
      try {
        window.getSelection()?.removeAllRanges();
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if element cannot capture this pointer
      }
    }

    if (g.axis === 'horizontal') {
      g.lastDx = dx;
      trackerRef.current.push(e.clientX, 0, performance.now());

      const liveStep: -1 | 1 = isRtl ? (dx > 0 ? 1 : -1) : dx < 0 ? 1 : -1;
      const canMove = liveStep === 1 ? canGoNext : canGoPrev;
      const visualX = canMove
        ? rubberband(dx * 0.62, 180, 0.72)
        : rubberband(dx, 64, 0.32);

      xSpring.current.snap(visualX);
      applyVisualOffset(visualX);
    }
  };

  const finishGesture = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const g = gestureRef.current;
    if (!g.active || g.pointerId !== e.pointerId) return;

    const wasHorizontal = g.axis === 'horizontal';
    const dx = g.lastDx;
    g.active = false;
    g.axis = 'none';

    if (activeSwipeOwners.get(e.pointerId) === instanceIdRef.current) {
      activeSwipeOwners.delete(e.pointerId);
    }

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    if (!wasHorizontal) return;

    suppressClickUntilRef.current = performance.now() + 180;
    const { vx } = trackerRef.current.velocity();

    if (cancelled) {
      springBackToRest(vx * 0.25);
      return;
    }

    const projected = dx + projectMomentum(vx, 0.993) * 0.22;
    const committed =
      Math.abs(dx) >= 48 || (Math.abs(vx) >= 320 && Math.abs(projected) >= 65);
    const step: -1 | 1 = isRtl ? (dx > 0 ? 1 : -1) : dx < 0 ? 1 : -1;

    if (committed && step === 1 && canGoNext) {
      sharedSoundEngine.playTick(1.04);
      xSpring.current.snap(0);
      applyVisualOffset(0);
      onGoNext();
      return;
    }

    if (committed && step === -1 && canGoPrev) {
      sharedSoundEngine.playTick(0.96);
      xSpring.current.snap(0);
      applyVisualOffset(0);
      onGoPrev();
      return;
    }

    springBackToRest(vx * 0.3);
  };

  return (
    <div
      ref={containerRef}
      style={{ touchAction: 'pan-y' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishGesture(e, false)}
      onPointerCancel={(e) => finishGesture(e, true)}
      onDragStart={(e) => e.preventDefault()}
      onClickCapture={(e) => {
        if (performance.now() < suppressClickUntilRef.current) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </div>
  );
};
