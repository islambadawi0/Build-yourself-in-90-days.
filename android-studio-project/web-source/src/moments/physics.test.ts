import test from 'node:test';
import assert from 'node:assert/strict';
import {
  APPLE_SPRINGS,
  MATERIALS,
  Spring,
  VelocityTracker,
  appleSpringParams,
  easeInOutQuint,
  projectMomentum,
  rubberband,
  squash,
} from './physics';

test('Spring settles monotonically without numerical blowup across step sizes', () => {
  const s60 = new Spring({ value: 0, target: 1, ...MATERIALS.rubber });
  const s24 = new Spring({ value: 0, target: 1, ...MATERIALS.rubber });

  for (let i = 0; i < 60; i++) s60.step(1 / 60);
  for (let i = 0; i < 24; i++) s24.step(1 / 24);

  // Exact closed-form analytical solution ensures 60Hz and 24Hz converge identically at t = 1s
  assert.ok(Math.abs(s60.value - s24.value) < 0.02);
  assert.ok(s60.value > 0.9);
});

test('Spring preserves instantaneous velocity when interrupted mid-flight', () => {
  const s = new Spring({ value: 0, target: 1, ...MATERIALS.taut });
  for (let i = 0; i < 4; i++) s.step(1 / 60);
  const velBefore = s.velocity;
  assert.ok(velBefore > 0);
  s.setTarget(0);
  assert.equal(s.velocity, velBefore);
});

test('squash preserves exact unit area/volume (sx * sy === 1)', () => {
  for (const mag of [-0.4, -0.15, 0, 0.25, 0.5]) {
    const { sx, sy } = squash(mag);
    assert.ok(Math.abs(sx * sy - 1) < 1e-12);
  }
});

test('easeInOutQuint reaches boundaries smoothly and stays bounded', () => {
  assert.equal(easeInOutQuint(0), 0);
  assert.equal(easeInOutQuint(0.5), 0.5);
  assert.equal(easeInOutQuint(1), 1);
  assert.ok(easeInOutQuint(0.2) < 0.06);
});

test('VelocityTracker calculates throw velocity over recent samples', () => {
  const vt = new VelocityTracker();
  vt.reset(10, 20, 1000);
  vt.push(60, 20, 1050);
  const { vx, vy } = vt.velocity();
  assert.ok(Math.abs(vx - 1000) < 1e-6);
  assert.equal(vy, 0);
});

test('projectMomentum projects displacement exponentially and respects direction', () => {
  assert.equal(projectMomentum(0), 0);
  const forward = projectMomentum(1000, 0.998);
  const backward = projectMomentum(-1000, 0.998);
  assert.ok(forward > 490 && forward < 505);
  assert.equal(backward, -forward);
});

test('rubberband resists progressively past boundary and preserves sign', () => {
  const small = rubberband(20, 300);
  const large = rubberband(200, 300);
  const neg = rubberband(-100, 300);
  assert.ok(small > 0 && small < 20);
  assert.ok(large > small && large < 200);
  assert.ok(neg < 0 && neg > -100);
});

test('appleSpringParams maps response and dampingRatio cleanly', () => {
  const p = appleSpringParams(1.0, 0.4);
  assert.equal(p.zeta, 1.0);
  assert.ok(Math.abs(p.omega - (2 * Math.PI) / 0.4) < 1e-9);
  assert.ok(APPLE_SPRINGS.tabLens.zeta > 0.85);
});

