import assert from 'node:assert/strict';
import test from 'node:test';
import { addDays, isComplete, makeDemo, routineEntries, selectGuidance, updateEntry } from '../src/compass.ts';
import type { Answers, CheckIn } from '../src/compass.ts';

const today = '2026-12-02';
const onDay = (offset: number, answers: Answers): CheckIn => ({ ...answers, date: addDays(today, offset) });

test('irritation takes precedence over improvement, even in a partial check-in', () => {
  const earlier = onDay(-1, { used: true, comfort: 'comfortable', improvement: 'clear' });
  const result = selectGuidance([earlier, onDay(0, { comfort: 'irritated' })], today);
  assert.equal(result.kind, 'seek');
  assert.match(result.action, /Stop using/);
});

test('one mild report prompts reassessment and repeated recent discomfort prompts qualified guidance', () => {
  const mild = onDay(0, { comfort: 'mild', improvement: 'some' });
  assert.equal(selectGuidance([mild], today).kind, 'review');
  assert.equal(selectGuidance([mild, onDay(-3, { comfort: 'mild' })], today).kind, 'seek');
  assert.equal(selectGuidance([mild, onDay(-8, { comfort: 'mild' })], today).kind, 'review');
});

test('a newer comfort report supersedes an earlier irritation report', () => {
  const entries = [onDay(-2, { comfort: 'irritated' }), onDay(0, { comfort: 'comfortable', improvement: 'some' })];
  assert.equal(selectGuidance(entries, today).kind, 'monitor');
});

test('worsening, repeated lack of change or several skips prompts reassessment', () => {
  assert.equal(selectGuidance([onDay(0, { comfort: 'comfortable', improvement: 'worse' })], today).kind, 'review');
  assert.equal(selectGuidance(Array.from({ length: 5 }, (_, day) => onDay(-day, { improvement: 'same' })), today).kind, 'review');
  assert.equal(selectGuidance([0, -2, -4].map((offset) => onDay(offset, { used: false })), today).kind, 'review');
});

test('14 fictional check-ins initially recommend monitoring and resetting leaves today open', () => {
  const demo = makeDemo(today);
  assert.equal(demo.entries.length, 14);
  assert.equal(demo.startDate, '2026-11-18');
  assert.ok(demo.entries.every(isComplete));
  assert.equal(selectGuidance(routineEntries(demo, today), today).kind, 'monitor');
  const changed = updateEntry(demo.entries, today, { comfort: 'irritated' });
  assert.equal(selectGuidance(changed, today).kind, 'seek');
  assert.equal(makeDemo(today).entries.some(({ date }) => date === today), false);
});

test('auto-saving merges edits by date, including a skipped-use response', () => {
  let entries = updateEntry([], today, { used: false });
  assert.equal(isComplete(entries[0]), false);
  entries = updateEntry(entries, today, { comfort: 'mild' });
  entries = updateEntry(entries, today, { improvement: 'some' });
  entries = updateEntry(entries, today, { comfort: 'comfortable' });
  assert.deepEqual(entries, [onDay(0, { used: false, comfort: 'comfortable', improvement: 'some' })]);
  assert.equal(isComplete(entries[0]), true);
});

test('routine charts and guidance ignore entries outside its date range', () => {
  const routine = { ...makeDemo(today), startDate: '2026-12-01' };
  const entries = [onDay(1, { comfort: 'irritated' }), onDay(-2, { comfort: 'irritated' }), onDay(-1, { comfort: 'comfortable' })];
  assert.deepEqual(routineEntries({ ...routine, entries }, today), [entries[2]]);
  assert.equal(selectGuidance([], today).kind, 'monitor');
});
