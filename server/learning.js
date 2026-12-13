import settings from '../data/settings.json' with { type: 'json' };
export { settings };
export const DAY = 86400000;
export const outcomes = ['Solved', 'Not solved', 'Abandoned'];
export const prompts = [
  'Initial observation',
  'Chosen approach',
  'Why it works',
  'Mistake made',
  'What to remember',
];
const solved = (a) => a.outcome === 'Solved';
const independent = (a) => solved(a) && a.help === 'None';
const percent = (n, d) => (d ? Math.round((100 * n) / d) : null);
export function activeMs(a, now) {
  return a.elapsed + (a.state === 'running' ? Math.max(0, now - a.since) : 0);
}
export function localDay(at, timeZone) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(at);
}
export function nextInterval(previous, a, difficulty) {
  if (!solved(a) || !['None', 'Small hint'].includes(a.help)) return 1;
  if (a.help === 'Small hint' || a.elapsed > settings.targetMinutes[difficulty] * 60000 * 1.5)
    return Math.min(settings.maximumIntervalDays, Math.max(1, Math.ceil(previous * 1.2)));
  return Math.min(settings.maximumIntervalDays, Math.max(3, Math.ceil(previous * 2.2)));
}
export function recommend(score) {
  if (score === null) return 'Practise more representative questions.';
  if (score >= 80) return 'Explore the next topic or a harder pattern.';
  if (score >= 60) return 'Target weak patterns in the Top 10.';
  return 'Revisit fundamentals and practise the Top 10.';
}
function progress(name, questions, attempts, now, queue) {
  const ids = new Set(questions.map((q) => q.id));
  const history = attempts.filter((a) => ids.has(a.qid));
  const latest = [...new Map(history.map((a) => [a.qid, a])).values()];
  const failures = history.filter((a) => !solved(a)).length;
  const assisted = history.filter((a) => solved(a) && !independent(a)).length;
  const slow = history.filter(
    (a) => a.elapsed > settings.targetMinutes[a.difficulty] * 60000,
  ).length;
  const seenMistakes = new Set();
  const recurring = history.find((a) => {
    if (!a.mistake) return false;
    if (seenMistakes.has(a.mistake)) return true;
    seenMistakes.add(a.mistake);
    return false;
  })?.mistake;
  const failedReviews = history.filter((a) => a.revision && !solved(a)).length;
  const reasons = [];
  if (failures >= 2) reasons.push(failures + ' unsuccessful attempts');
  if (assisted >= 2) reasons.push(assisted + ' assisted solves');
  if (slow >= 2) reasons.push(slow + ' attempts beyond target time');
  if (failedReviews >= 2) reasons.push(failedReviews + ' missed reviews');
  if (recurring) reasons.push('Repeated mistake: ' + recurring);
  const mean = (rows, metric) => {
    let sum = 0,
      weights = 0;
    for (const a of rows) {
      const weight = 1 / (1 + Math.max(0, now - a.at) / (30 * DAY));
      sum += metric(a) * weight;
      weights += weight;
    }
    return weights ? Math.round(sum / weights) : null;
  };
  const timed = latest.filter((a) => a.mode !== 'untimed' && a.elapsed > 0);
  const reviews = history.filter((a) => a.revision && a.delayed);
  const components = {
    accuracy: mean(latest, (a) => (solved(a) ? 100 : 0)),
    time: mean(timed, (a) =>
      solved(a)
        ? Math.min(100, (100 * settings.targetMinutes[a.difficulty] * 60000) / a.elapsed)
        : 0,
    ),
    independence: mean(latest, (a) => (solved(a) ? settings.helpScores[a.help] : 0)),
    retention: mean(reviews, (a) => (solved(a) ? settings.helpScores[a.help] : 0)),
  };
  const provisional =
    latest.length < settings.minimumUnique ||
    !latest.some((a) => a.difficulty !== 'Easy') ||
    Object.values(components).includes(null);
  const score = provisional
    ? null
    : Math.round(Object.entries(components).reduce((s, [k, v]) => s + v * settings.weights[k], 0));
  const complete = history.filter((a) => a.mode !== 'untimed');
  const countQs = (predicate) => new Set(history.filter(predicate).map((a) => a.qid)).size;
  const recent = history.slice(-3),
    earlier = history.slice(-6, -3);
  const independentChange =
    earlier.length === 3
      ? percent(recent.filter(independent).length, 3) -
        percent(earlier.filter(independent).length, 3)
      : null;
  return {
    name,
    independentChange,
    total: questions.filter((q) => q.active).length,
    attempts: history.length,
    unique: latest.length,
    solved: countQs(solved),
    independent: countQs(independent),
    assisted: countQs((a) => solved(a) && !independent(a)),
    avgMs: complete.length
      ? Math.round(complete.reduce((s, a) => s + a.elapsed, 0) / complete.length)
      : null,
    score,
    provisional,
    components,
    reasons,
    last: history.at(-1)?.at ?? null,
    due: queue.filter((r) => ids.has(r.qid) && r.due <= now).length,
    recommendation: reasons.length
      ? 'Review ' + name + ' and practise its Top 10.'
      : recommend(score),
  };
}
export function learn(questions, records, actions, user, now) {
  const byId = new Map(questions.map((q) => [q.id, q]));
  const history = records
    .filter((a) => a.state === 'completed')
    .sort((a, b) => a.at - b.at || a._id.localeCompare(b._id));
  const schedules = new Map(),
    flags = Object.create(null),
    days = new Map();
  const events = [...history, ...actions].sort((a, b) => a.at - b.at || a._id.localeCompare(b._id));
  for (const event of events) {
    const q = byId.get(event.qid);
    if (!q) continue;
    const prev = schedules.get(q.id);
    if (event.action) {
      if (prev) {
        prev.due = event.at + (event.action === 'skip' ? DAY : 2 * DAY);
        prev.deferred = true;
        prev.reason = event.action === 'skip' ? 'Skipped for a day' : 'Postponed for two days';
      }
      continue;
    }
    const interval = nextInterval(prev?.interval ?? 0, event, q.difficulty);
    schedules.set(q.id, {
      qid: q.id,
      due: event.at + interval * DAY,
      interval,
      last: event.at,
      reason: !solved(event)
        ? 'Revisit after an unsuccessful attempt'
        : !independent(event)
          ? 'Reinforce an assisted solve'
          : 'Recall after independent practice',
    });
    flags[q.id] = solved(event) ? 'Solved' : 'Attempted';
    if (event.outcome === 'Abandoned') continue;
    const day = event.day;
    const stats = days.get(day) ?? {
      day,
      attempts: 0,
      minutes: 0,
      reviews: 0,
      independent: 0,
      reviewSolves: 0,
    };
    stats.attempts++;
    stats.minutes += event.elapsed / 60000;
    stats.reviews += Number(event.revision);
    stats.independent += Number(independent(event));
    stats.reviewSolves += Number(event.revision && solved(event));
    days.set(day, stats);
  }
  const queue = [...schedules.values()]
    .filter((r) => byId.get(r.qid)?.active)
    .sort((a, b) => a.due - b.due);
  const active = questions.filter((q) => q.active);
  const summarize = (key) =>
    [...new Set(questions.flatMap((q) => q[key]))].map((name) =>
      progress(
        name,
        questions.filter((q) => q[key].includes(name)),
        history,
        now,
        queue,
      ),
    );
  const topics = summarize('topics'),
    patterns = summarize('patterns');
  const weak = new Set(topics.filter((t) => t.reasons.length).map((t) => t.name));
  const today = localDay(now, user.zone);
  const reviewed = new Set(history.filter((a) => a.day === today && a.revision).map((a) => a.qid));
  for (const item of queue) {
    if (item.deferred && item.due > now) reviewed.add(item.qid);
  }
  const candidates = active.filter(
    (q) => q.difficulty === 'Medium' && q.topics.some((t) => weak.has(t)) && !reviewed.has(q.id),
  );
  const brush = [],
    used = new Set();
  for (const q of candidates) {
    if (q.patterns.some((p) => !used.has(p))) {
      brush.push(q.id);
      q.patterns.forEach((p) => used.add(p));
    }
    if (brush.length === 3) break;
  }
  for (const q of candidates) {
    if (brush.length === 3) break;
    if (!brush.includes(q.id)) brush.push(q.id);
  }
  const due = queue.filter((r) => r.due <= now);
  due.sort(
    (a, b) =>
      Math.floor((now - b.due) / DAY) - Math.floor((now - a.due) / DAY) ||
      Number(byId.get(b.qid).topics.some((t) => weak.has(t))) -
        Number(byId.get(a.qid).topics.some((t) => weak.has(t))) ||
      a.due - b.due,
  );
  due.forEach((r) => (flags[r.qid] = 'Needs revision'));
  let dayCursor = Date.parse(today + 'T00:00:00Z'),
    streak = 0;
  if (!days.has(today)) dayCursor -= DAY;
  while (days.has(new Date(dayCursor).toISOString().slice(0, 10))) {
    streak++;
    dayCursor -= DAY;
  }
  const trends = [...days.values()]
    .sort((a, b) => b.day.localeCompare(a.day))
    .map((d) => ({
      ...d,
      minutes: Math.floor(d.minutes),
      independentRate: percent(d.independent, d.attempts),
      retentionRate: percent(d.reviewSolves, d.reviews),
    }));
  const goalDone = trends.find((d) => d.day === today)?.[user.goal.unit] ?? 0;
  return {
    topics,
    patterns,
    flags,
    due,
    upcoming: queue.filter((r) => r.due > now),
    brush,
    available: candidates.length,
    streak,
    trends,
    goalDone,
    next: due[0]?.qid ?? brush[0] ?? active.find((q) => !flags[q.id])?.id ?? active[0]?.id ?? null,
  };
}
