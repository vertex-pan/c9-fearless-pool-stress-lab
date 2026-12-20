import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SAMPLE_SERIES,
  cloneSeries,
  validateSeries,
  getLockedChampions,
  analyzeSeries,
  addGame,
  computeAttritionCurve,
  buildCoachBriefMarkdown,
} from '../src/engine.js';

test('locks every champion picked across completed games', () => {
  const locked = getLockedChampions(SAMPLE_SERIES.games);
  assert.equal(locked.size, 20);
  assert.ok(locked.has('Azir'));
  assert.ok(locked.has('Braum'));
  assert.ok(locked.has('Taliyah'));
});

test('flags opponent thin roles as HIGH/CRITICAL after Game 2', () => {
  const report = analyzeSeries(SAMPLE_SERIES);
  assert.equal(report.nextGame, 3);
  assert.equal(report.lockedCount, 20);
  assert.equal(report.red.byRole.TOP.remainingCount, 1);
  assert.equal(report.red.byRole.TOP.risk, 'CRITICAL');
  assert.equal(report.red.byRole.JGL.remainingCount, 1);
  assert.equal(report.red.byRole.JGL.risk, 'CRITICAL');
  assert.ok(report.red.criticalRoles.includes('TOP'));
});

test('current bans tighten remaining pools and prioritize scarce roles', () => {
  const before = analyzeSeries(SAMPLE_SERIES);
  assert.equal(before.banRecommendations.length, 4);
  assert.ok(before.banRecommendations[0].score > 0);
  assert.ok(before.banRecommendations[0].reason.includes('Squeezes'));

  const after = analyzeSeries(SAMPLE_SERIES, ['Ornn']);
  assert.equal(after.red.byRole.TOP.remainingCount, 0);
  assert.equal(after.red.byRole.TOP.bannedCount, 1);
  assert.equal(after.red.byRole.TOP.risk, 'CRITICAL');
});

test('addGame enforces Fearless lockout and duplicate-pick rules', () => {
  const base = cloneSeries(SAMPLE_SERIES);
  const updated = addGame(
    base,
    { TOP: 'Gnar', JGL: 'Viego', MID: 'Sylas', ADC: 'Ezreal', SUP: 'Alistar' },
    { TOP: 'Ornn', JGL: 'Skarner', MID: 'Hwei', ADC: 'Jhin', SUP: 'Leona' },
  );
  assert.equal(updated.games.length, 3);
  assert.throws(() => addGame(updated, { TOP: 'Azir' }, {}), /Fearless violation/);
  assert.throws(() => addGame(updated, { TOP: 'Camille' }, { TOP: 'Camille' }), /Duplicate pick/);
});

test('validateSeries accepts sample data and rejects malformed input', () => {
  assert.equal(validateSeries(SAMPLE_SERIES).ok, true);
  assert.equal(validateSeries({ format: 'BO7' }).ok, false);
  assert.equal(validateSeries(null).ok, false);
});

test('computeAttritionCurve and buildCoachBriefMarkdown produce coherent outputs', () => {
  const curve = computeAttritionCurve(SAMPLE_SERIES);
  assert.equal(curve.length, 3);
  assert.equal(curve[0].blueStressPct, 0);
  assert.ok(curve[2].redStressPct > curve[2].blueStressPct);

  const md = buildCoachBriefMarkdown(SAMPLE_SERIES, ['Ornn']);
  assert.ok(md.includes('Coach Brief'));
  assert.ok(md.includes('Ornn'));
  assert.ok(md.includes('Top Attrition Bans'));
});
