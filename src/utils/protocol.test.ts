import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PREFERENCES,
  calculateChallengeCompletionRate,
  calculateDailyDisciplineScore,
  calculatePrayerStats,
  calculatePromiseIntegrity,
  calculateQuranPlanStats,
  calculateSleepDurationHours,
  clampPercentage,
  createDefaultDailyLog,
  createInitialProtocolState,
  evaluateSpiritualAchievements,
  formatTimerClock,
  getArabicWeekDayIndex,
  getProtocolDayNumber,
  isSunday,
  resolveEffectiveAccentColor,
  resolveIsDarkTheme,
  shiftIsoDate,
  toggleChallengeId,
  toggleFocusAreaSelection,
  validateProtocolImport,
} from './protocol';

test('getProtocolDayNumber calculates day within 1..90 range', () => {
  assert.equal(getProtocolDayNumber('2026-01-01', '2026-01-01'), 1);
  assert.equal(getProtocolDayNumber('2026-01-01', '2026-01-10'), 10);
  assert.equal(getProtocolDayNumber('2026-01-01', '2026-06-01'), 90);
  assert.equal(getProtocolDayNumber('2026-01-10', '2026-01-01'), 1);
});

test('calculateSleepDurationHours handles overnight sleep ranges', () => {
  assert.equal(calculateSleepDurationHours('23:00', '06:00'), 7);
  assert.equal(calculateSleepDurationHours('23:30', '07:00'), 7.5);
  assert.equal(calculateSleepDurationHours('01:00', '08:30'), 7.5);
});

test('toggleFocusAreaSelection strictly enforces max 3 areas', () => {
  let areas = ['body', 'skill'];
  areas = toggleFocusAreaSelection(areas, 'discipline', 3);
  assert.deepEqual(areas, ['body', 'skill', 'discipline']);

  const capped = toggleFocusAreaSelection(areas, 'focus', 3);
  assert.deepEqual(capped, ['body', 'skill', 'discipline']);

  const removed = toggleFocusAreaSelection(capped, 'skill', 3);
  assert.deepEqual(removed, ['body', 'discipline']);
  const replaced = toggleFocusAreaSelection(removed, 'focus', 3);
  assert.deepEqual(replaced, ['body', 'discipline', 'focus']);
});

test('calculateDailyDisciplineScore reflects completed daily checks accurately', () => {
  const log = createDefaultDailyLog('2026-11-28');
  const initialScore = calculateDailyDisciplineScore(log, 150, 10000);
  assert.equal(initialScore.totalCount, 8);
  assert.equal(initialScore.completedCount, 1);
  assert.equal(initialScore.percentage, 13);

  const maxed = {
    ...log,
    hardestTaskBeforeSocial: true,
    sleepScheduleKept: true,
    plannedNightBefore: true,
    actedWithoutMotivation: true,
    workoutCompleted: true,
    proteinGrams: 160,
    stepsCount: 10500,
    focusMinutes: 75,
    roomOrganized: true,
    workspaceClean: true,
  };
  const fullScore = calculateDailyDisciplineScore(maxed, 150, 10000);
  assert.equal(fullScore.completedCount, 8);
  assert.equal(fullScore.percentage, 100);
});

test('formatTimerClock formats countdown minutes and seconds cleanly', () => {
  assert.equal(formatTimerClock(3600), '60:00');
  assert.equal(formatTimerClock(90 * 60), '90:00');
  assert.equal(formatTimerClock(65), '01:05');
  assert.equal(formatTimerClock(-5), '00:00');
});

test('calculatePromiseIntegrity computes kept vs broken promise ratio', () => {
  const stats = calculatePromiseIntegrity([
    { id: '1', promise: 'A', kept: true },
    { id: '2', promise: 'B', kept: true },
    { id: '3', promise: 'C', kept: false },
    { id: '4', promise: 'D', kept: null },
  ]);
  assert.equal(stats.kept, 2);
  assert.equal(stats.broken, 1);
  assert.equal(stats.pending, 1);
  assert.equal(stats.rate, 67);
});

test('date helpers shift days, detect Sunday, and map Arabic week index', () => {
  assert.equal(getArabicWeekDayIndex('2026-11-28'), 0);
  assert.equal(isSunday('2026-11-28'), false);
  const nextDay = shiftIsoDate('2026-11-28', 1);
  assert.equal(nextDay, '2026-11-29');
  assert.equal(isSunday(nextDay), true);
  assert.equal(getArabicWeekDayIndex(nextDay), 1);
});

test('clampPercentage clamps values between 0 and 100', () => {
  assert.equal(clampPercentage(-10), 0);
  assert.equal(clampPercentage(42.6), 43);
  assert.equal(clampPercentage(135), 100);
});

test('resolveEffectiveAccentColor respects manual choice and auto-dynamic progression', () => {
  assert.equal(
    resolveEffectiveAccentColor({ ...DEFAULT_PREFERENCES, accentColor: 'emerald', dynamicAutoColor: false }, 1),
    'emerald'
  );
  assert.equal(
    resolveEffectiveAccentColor({ ...DEFAULT_PREFERENCES, dynamicAutoColor: true }, 1),
    'cobalt'
  );
  assert.equal(
    resolveEffectiveAccentColor({ ...DEFAULT_PREFERENCES, dynamicAutoColor: true }, 16),
    'emerald'
  );
  assert.equal(
    resolveEffectiveAccentColor({ ...DEFAULT_PREFERENCES, dynamicAutoColor: true }, 31),
    'amber'
  );
});

test('resolveIsDarkTheme handles dark, light, and system modes', () => {
  assert.equal(resolveIsDarkTheme('dark', false), true);
  assert.equal(resolveIsDarkTheme('light', true), false);
  assert.equal(resolveIsDarkTheme('system', true), true);
  assert.equal(resolveIsDarkTheme('system', false), false);
});

test('validateProtocolImport validates JSON backup safely', () => {
  assert.equal(validateProtocolImport('not json', '2026-11-28'), null);
  assert.equal(validateProtocolImport('{}', '2026-11-28'), null);

  const initial = createInitialProtocolState('2026-11-28');
  initial.primarySkill = 'AI Engineering';
  const imported = validateProtocolImport(JSON.stringify(initial), '2026-11-28');
  assert.ok(imported);
  assert.equal(imported.primarySkill, 'AI Engineering');
});

test('toggleChallengeId and calculateChallengeCompletionRate track daily brain challenges', () => {
  let completed: string[] = [];
  completed = toggleChallengeId(completed, 'ch-1');
  completed = toggleChallengeId(completed, 'ch-2');
  assert.deepEqual(completed, ['ch-1', 'ch-2']);
  assert.equal(calculateChallengeCompletionRate(completed, 10), 20);

  completed = toggleChallengeId(completed, 'ch-1');
  assert.deepEqual(completed, ['ch-2']);
  assert.equal(calculateChallengeCompletionRate(completed, 10), 10);
  assert.equal(calculateChallengeCompletionRate(completed, 0), 0);
});

test('calculatePrayerStats aggregates mosque, outside, and missed counts per prayer', () => {
  const day1 = createDefaultDailyLog('2026-11-28');
  day1.spiritual.prayers = {
    fajr: 'mosque',
    dhuhr: 'outside',
    asr: 'mosque',
    maghrib: 'missed',
    isha: 'mosque',
  };
  const day2 = createDefaultDailyLog('2026-11-29');
  day2.spiritual.prayers = {
    fajr: 'mosque',
    dhuhr: 'mosque',
    asr: 'pending',
    maghrib: 'mosque',
    isha: 'outside',
  };

  const stats = calculatePrayerStats({ '2026-11-28': day1, '2026-11-29': day2 });
  assert.equal(stats.byPrayer.fajr.mosque, 2);
  assert.equal(stats.byPrayer.fajr.outside, 0);
  assert.equal(stats.byPrayer.fajr.missed, 0);
  assert.equal(stats.byPrayer.fajr.mosqueRate, 100);

  assert.equal(stats.byPrayer.dhuhr.mosque, 1);
  assert.equal(stats.byPrayer.dhuhr.outside, 1);
  assert.equal(stats.byPrayer.dhuhr.mosqueRate, 50);
  assert.equal(stats.byPrayer.dhuhr.prayedRate, 100);

  assert.equal(stats.byPrayer.maghrib.missed, 1);
  assert.equal(stats.byPrayer.maghrib.mosque, 1);
  assert.equal(stats.totalMosque, 6);
  assert.equal(stats.totalOutside, 2);
  assert.equal(stats.totalMissed, 1);
  assert.equal(stats.totalLogged, 9);
});

test('calculateQuranPlanStats and evaluateSpiritualAchievements work deterministically', () => {
  const state = createInitialProtocolState('2026-11-28');
  state.quranDailyGoalPages = 10;
  const log = state.dailyLogs['2026-11-28'];
  log.spiritual.quranPagesRead = 10;
  log.spiritual.morningAdhkarDone = true;
  log.spiritual.eveningAdhkarDone = true;
  log.spiritual.hadithsReadIds = ['had-1', 'had-2', 'had-3', 'had-4', 'had-5'];
  log.spiritual.prayers = {
    fajr: 'mosque',
    dhuhr: 'mosque',
    asr: 'mosque',
    maghrib: 'mosque',
    isha: 'mosque',
  };

  const qStats = calculateQuranPlanStats(10, 10, state.dailyLogs, 90);
  assert.equal(qStats.dailyPct, 100);
  assert.equal(qStats.totalPagesRead, 100);
  assert.equal(qStats.daysToFinish, 51);

  state.quranTotalPagesOffset = 90;
  const achievements = evaluateSpiritualAchievements(state, log);
  const byId = Object.fromEntries(achievements.map((a) => [a.id, a]));
  assert.equal(byId['ach-mosque-5'].unlocked, true);
  assert.equal(byId['ach-quran-daily'].unlocked, true);
  assert.equal(byId['ach-quran-100'].unlocked, true);
  assert.equal(byId['ach-adhkar'].unlocked, true);
  assert.equal(byId['ach-hadith-5'].unlocked, true);
});
