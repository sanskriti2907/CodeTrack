import test from 'node:test';
import assert from 'node:assert/strict';
import { activeMs, DAY, learn, localDay, nextInterval, recommend } from '../server/learning.js';
import questions from '../data/questions.json' with { type: 'json' };

const user = { zone: 'America/New_York', goal: { unit: 'attempts', target: 2 } };
const day = Date.UTC(2026, 10, 2, 17);
function attempt(q, i, overrides = {}) {
  return {
    _id: String(i),
    qid: q.id,
    difficulty: q.difficulty,
    state: 'completed',
    at: day + i,
    day: localDay(day + i, user.zone),
    mode: 'timer',
    elapsed: 600000,
    outcome: 'Solved',
    help: 'None',
    revision: false,
    ...overrides,
  };
}
test('mastery components, minimum evidence, easy repetitions and advisory thresholds', () => {
  const arrays = questions.filter((q) => q.topics.includes('Arrays'));
  const rows = arrays.map((q, i) => attempt(q, i, { revision: i === 2, delayed: i === 2 }));
  const stats = learn(questions, rows, [], user, day + DAY).topics.find((t) => t.name === 'Arrays');
  assert.equal(stats.provisional, false);
  assert.equal(stats.score, 100);
  assert.deepEqual(stats.components, {
    accuracy: 100,
    time: 100,
    independence: 100,
    retention: 100,
  });
  const duplicates = Array.from({ length: 8 }, (_, i) =>
    attempt(arrays[0], i, { help: 'Major hint' }),
  );
  const small = learn(questions, duplicates, [], user, day + DAY).topics.find(
    (t) => t.name === 'Arrays',
  );
  assert.equal(small.score, null);
  assert.equal(small.unique, 1);
  assert.equal(small.components.independence, 40);
  assert.equal(small.independent, 0);
  assert.match(recommend(85), /next topic/);
  assert.match(recommend(65), /weak patterns/);
});
test('strong, slow, lightly assisted, failed and heavily assisted recall change intervals', () => {
  const a = attempt(questions[0], 1);
  assert.equal(nextInterval(3, a, 'Easy'), 7);
  assert.equal(nextInterval(3, { ...a, help: 'Small hint' }, 'Easy'), 4);
  assert.equal(nextInterval(3, { ...a, elapsed: 3600000 }, 'Easy'), 4);
  for (const b of [{ help: 'Editorial' }, { help: 'Video' }, { outcome: 'Not solved' }])
    assert.equal(nextInterval(8, { ...a, ...b }, 'Medium'), 1);
  assert.equal(nextInterval(89, a, 'Easy'), 90);
});
test('repeated failures select distinct Medium patterns and report actual availability', () => {
  const q = questions[0],
    a = attempt(q, 0, { outcome: 'Not solved' });
  assert.equal(learn(questions, [a], [], user, day).brush.length, 0);
  const history = [a, { ...a, _id: 'two', at: day + 1 }];
  const r = learn(questions, history, [], user, day + DAY + 2);
  assert.equal(r.brush.length, 3);
  assert.equal(new Set(r.brush).size, 3);
  assert.equal(r.due[0].qid, q.id);
  assert.ok(new Set(r.brush.map((id) => questions.find((q) => q.id === id).patterns[0])).size >= 2);
  const limited = learn([questions[0], questions[2]], history, [], user, day + DAY + 2);
  assert.equal(limited.available, 1);
  assert.equal(limited.brush.length, 1);
  for (const action of ['skip', 'postpone']) {
    const next = learn(
      questions,
      history,
      [{ _id: 'action', qid: q.id, action, at: day + DAY + 2 }],
      user,
      day + DAY + 3,
    );
    assert.equal(next.due.length, 0);
    assert.equal(next.trends[0].reviews, 0);
    assert.equal(next.upcoming[0].interval, 1);
  }
});
test('local day boundaries, DST, meaningful activity and streak grace day', () => {
  assert.equal(localDay(Date.UTC(2026, 10, 1, 3), user.zone), '2026-10-31');
  assert.equal(localDay(Date.UTC(2026, 10, 1, 6), user.zone), '2026-11-01');
  const rows = [attempt(questions[0], 0), attempt(questions[0], -DAY)];
  assert.equal(learn(questions, rows, [], user, day + DAY).streak, 2);
  assert.equal(learn(questions, rows, [], user, day + 2 * DAY).streak, 0);
  const blank = learn(
    questions,
    [attempt(questions[0], 0, { outcome: 'Abandoned' })],
    [],
    user,
    day,
  );
  assert.equal(blank.goalDone, 0);
  assert.equal(blank.streak, 0);
});
test('countdown and pause exclusion', () => {
  assert.equal(activeMs({ state: 'running', since: 5000, elapsed: 0 }, 2000), 0);
  assert.equal(activeMs({ state: 'running', since: 5000, elapsed: 10 }, 7000), 2010);
  assert.equal(activeMs({ state: 'paused', since: null, elapsed: 2010 }, 99999), 2010);
});

test('review priority, daily brush-up deduplication and postponed items', () => {
  const medium = questions.find((q) => q.id === 'lc-11');
  const trees = questions.find((q) => q.id === 'lc-104');
  const misses = [
    attempt(medium, -DAY - 10, { outcome: 'Not solved' }),
    attempt(medium, -DAY - 1, { outcome: 'Not solved' }),
    attempt(trees, -DAY - 2, { outcome: 'Not solved' }),
  ];
  const initial = learn(questions, misses, [], user, day);
  assert.deepEqual(
    initial.due.map((r) => r.qid),
    [medium.id, trees.id],
  );
  const completed = learn(
    questions,
    [...misses, attempt(medium, 0, { revision: true })],
    [],
    user,
    day,
  );
  assert.ok(!completed.brush.includes(medium.id));
  const deferred = learn(
    questions,
    misses,
    [{ _id: 'defer', qid: medium.id, at: day, action: 'postpone' }],
    user,
    day + DAY,
  );
  assert.ok(!deferred.brush.includes(medium.id));
  assert.ok(deferred.upcoming.some((r) => r.qid === medium.id));
});
