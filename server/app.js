import express from 'express';
import { fileURLToPath } from 'node:url';
import { auth, safeUser } from './auth.js';
import { catalogue } from './catalogue.js';
import { check, choice, integer, string, zone } from './input.js';
import { activeMs, DAY, learn, localDay, outcomes, prompts, settings } from './learning.js';

function page(rows, query, size = 20) {
  const index = integer(Number(query.page ?? 1), 1, 1000000, 'page');
  return {
    items: rows.slice((index - 1) * size, index * size),
    total: rows.length,
    page: index,
    size,
  };
}
async function save(store, kind, previous, changes) {
  const next = { ...previous, ...changes, version: previous.version + 1 };
  check(
    await store.replace(kind, next, previous.version),
    'This record has changed. Refresh and try again.',
    409,
  );
  return next;
}
async function owned(store, kind, req) {
  const doc = await store.get(kind, req.params.id);
  check(doc && doc.owner === req.user.owner, 'Record unavailable.', 404);
  return doc;
}
async function question(store, id, active = false) {
  const q = (await catalogue(store)).questions.find((q) => q.id === id);
  check(q && (!active || q.active), 'Question unavailable or retired.', 404);
  return q;
}
function result(body) {
  return {
    outcome: choice(body.outcome, outcomes, 'outcome'),
    help: choice(body.help, Object.keys(settings.helpScores), 'assistance'),
    mistake: string(body.mistake ?? '', 'mistake category', 80, true),
    reflection: string(body.reflection ?? '', 'reflection', 2000, true),
  };
}
export function createApp(store, clock = Date.now) {
  const app = express();
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'X-Frame-Options': 'DENY',
      'Content-Security-Policy':
        "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self' https://cdn.jsdelivr.net/npm/@fontsource-variable/; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
    });
    if (req.path.startsWith('/api')) {
      res.set('Cache-Control', 'no-store');
      if (!['GET', 'HEAD'].includes(req.method)) {
        check(req.is('application/json'), 'Send JSON.', 415);
        const origin = req.get('origin');
        check(
          !origin ||
            origin ===
              (process.env.PUBLIC_ORIGIN ||
                (process.env.NODE_ENV === 'production' ? 'https' : 'http') +
                  '://' +
                  req.get('host')),
          'Origin rejected.',
          403,
        );
      }
    }
    next();
  });
  app.use(express.json({ limit: '32kb' }));
  app.use('/api', (req, res, next) => {
    if (req.method !== 'GET')
      check(
        req.body && typeof req.body === 'object' && !Array.isArray(req.body),
        'Supply a JSON object.',
      );
    next();
  });
  app.get('/api/health', async (req, res) => {
    await store.ping();
    res.json({ status: 'ready' });
  });
  auth(app, store, clock);
  const summaries = new Map();
  const load = async (user) => {
    const [cat, attempts, reviews] = await Promise.all([
      catalogue(store),
      store.list('attempts', user.owner),
      store.list('reviews', user.owner),
    ]);
    const now = clock();
    // Revisions of private records increase monotonically, including writes from another process.
    const key = [
      cat.version,
      user.version,
      reviews.length,
      attempts.length,
      attempts.reduce((sum, a) => sum + a.version, 0),
    ].join('/');
    let cached = summaries.get(user.owner);
    if (!cached || cached.key !== key || now < cached.from || now >= cached.until) {
      const insights = learn(cat.questions, attempts, reviews, user, now);
      const until = Math.min(
        (Math.floor(now / 60000) + 1) * 60000,
        insights.upcoming[0]?.due ?? Infinity,
      );
      cached = { key, from: now, until, insights };
      if (!summaries.has(user.owner) && summaries.size >= 64)
        summaries.delete(summaries.keys().next().value);
      summaries.set(user.owner, cached);
    }
    return { questions: cat.questions, attempts, insights: cached.insights };
  };
  app.get('/api/summary', async (req, res) => {
    const { questions, attempts, insights } = await load(req.user);
    const titles = Object.fromEntries(questions.map((q) => [q.id, q.title]));
    res.json({
      ...insights,
      titles,
      nextQuestion: questions.find(q=>q.id===insights.next),
      now: clock(),
      settings,
      open: attempts.filter((a) => a.state !== 'completed'),
      recent: attempts
        .filter((a) => a.state === 'completed')
        .sort((a, b) => b.at - a.at)
        .slice(0, 5),
    });
  });
  app.get('/api/questions', async (req, res) => {
    const { questions, insights } = await load(req.user);
    const f = req.query;
    const limit = Number(choice(f.collection ?? 'All', ['All', '10', '30', '100'], 'collection'));
    let rows = questions.filter((q) => q.active && (!f.topic || q.topics.includes(f.topic)));
    if (Number.isFinite(limit)) rows = rows.slice(0, limit);
    rows = rows.filter(
      (q) =>
        (!f.pattern || q.patterns.includes(f.pattern)) &&
        (!f.difficulty || q.difficulty === f.difficulty) &&
        (!f.status || (insights.flags[q.id] ?? 'Not started') === f.status) &&
        (!f.search || q.title.toLowerCase().includes(string(f.search, 'search').toLowerCase())),
    );
    res.json(
      page(
        rows.map((q) => ({ ...q, status: insights.flags[q.id] ?? 'Not started' })),
        f,
      ),
    );
  });
  app.get('/api/questions/:id', async (req, res) => res.json(await question(store, req.params.id)));
  app.get('/api/history', async (req, res) => {
    const index = integer(Number(req.query.page ?? 1), 1, 1000000, 'page');
    const qid = req.query.qid === undefined ? null : string(req.query.qid, 'question ID', 80);
    const size = 20;
    res.json({
      ...(await store.history(req.user.owner, qid, (index - 1) * size, size)),
      page: index,
      size,
    });
  });
  app.get('/api/attempts/:id', async (req, res) => res.json(await owned(store, 'attempts', req)));
  app.post('/api/attempts', async (req, res) => {
    const b = req.body;
    check(
      typeof b.id === 'string' && /^[0-9a-f-]{36}$/i.test(b.id),
      'Supply an attempt request ID.',
    );
    const q = await question(store, b.qid, true);
    const mode = choice(b.mode, ['timer', 'manual', 'untimed'], 'timing mode');
    check(typeof b.revision === 'boolean', 'Invalid revision flag.');
    const existing = await store.get('attempts', b.id);
    if (existing) {
      check(
        existing.owner === req.user.owner &&
          existing.qid === q.id &&
          existing.mode === mode &&
          existing.revision === b.revision,
        'Request ID unavailable.',
        409,
      );
      return res.json(existing);
    }
    const now = clock();
    const scheduled = b.revision && (await load(req.user)).insights.due.some((r) => r.qid === q.id);
    const a = {
      _id: b.id,
      owner: req.user.owner,
      qid: q.id,
      difficulty: q.difficulty,
      mode,
      revision: b.revision,
      scheduled,
      version: 1,
      started: now,
      since: now + settings.countdownSeconds * 1000,
      elapsed: 0,
      state: mode === 'timer' ? 'running' : 'draft',
    };
    check(await store.insert('attempts', a), 'Request raced. Retry.', 409);
    res.status(201).json(a);
  });
  app.post('/api/attempts/:id', async (req, res) => {
    const a = await owned(store, 'attempts', req);
    const b = req.body,
      now = clock();
    if (a.state === 'completed' && b.action === 'finish') return res.json(a);
    check(a.version === b.version, 'This attempt changed. Reload it.', 409);
    let changes;
    if (b.action === 'correct') {
      check(a.state === 'completed', 'Complete the attempt first.', 409);
      changes = { ...result(b), audit: [...(a.audit ?? []), { at: now, ...result(a) }] };
    } else if (b.action === 'pause') {
      check(a.state === 'running' && now >= a.since, 'Timer is not running yet.', 409);
      changes = { state: 'paused', elapsed: activeMs(a, now), since: null };
    } else if (b.action === 'resume') {
      check(a.state === 'paused', 'Timer is not paused.', 409);
      changes = { state: 'running', since: now };
    } else {
      check(b.action === 'finish' && a.state !== 'completed', 'Invalid attempt action.');
      check(a.state !== 'running' || now >= a.since, 'Wait for the countdown.', 409);
      const elapsed =
        a.mode === 'manual'
          ? integer(b.minutes, 0, 10080, 'manual minutes') * 60000
          : activeMs(a, now);
      const past = (await store.list('attempts', req.user.owner))
        .filter((p) => p.qid === a.qid && p.state === 'completed')
        .sort((a, b) => b.at - a.at);
      changes = {
        ...result(b),
        state: 'completed',
        elapsed,
        since: null,
        at: now,
        day: localDay(now, req.user.zone),
        delayed: Boolean(past[0] && now - past[0].at >= DAY),
      };
    }
    res.json(await save(store, 'attempts', a, changes));
  });
  app.get('/api/notes/:qid', async (req, res) => {
    await question(store, req.params.qid);
    res.json(
      (await store.get('notes', req.user.owner + '/' + req.params.qid)) ?? {
        fields: prompts.map(() => ''),
        tags: '',
        version: 0,
      },
    );
  });
  app.put('/api/notes/:qid', async (req, res) => {
    await question(store, req.params.qid);
    const id = req.user.owner + '/' + req.params.qid,
      b = req.body;
    check(Array.isArray(b.fields) && b.fields.length === 5, 'Supply all five note fields.');
    const fields = b.fields.map((v) => string(v, 'note', 3000, true)),
      tags = string(b.tags ?? '', 'tags', 150, true);
    const old = await store.get('notes', id);
    check((old?.version ?? 0) === b.version, 'Notes changed. Reload before editing.', 409);
    if (old)
      return res.json(
        await save(store, 'notes', old, {
          fields,
          tags,
          at: clock(),
          history: [...(old.history ?? []), { at: old.at, fields: old.fields, tags: old.tags }],
        }),
      );
    const note = { _id: id, owner: req.user.owner, fields, tags, at: clock(), version: 1 };
    check(await store.insert('notes', note), 'Notes changed. Reload.', 409);
    res.json(note);
  });
  app.post('/api/reviews/:qid', async (req, res) => {
    const { insights } = await load(req.user);
    const qid = req.params.qid,
      action = choice(req.body.action, ['skip', 'postpone'], 'review action');
    check(
      insights.due.some((r) => r.qid === qid),
      'This item is no longer due.',
      409,
    );
    const due = insights.due.find((r) => r.qid === qid);
    const event = {
      _id: req.user.owner + '/' + qid + '/' + due.due,
      owner: req.user.owner,
      qid,
      action,
      at: clock(),
    };
    check(await store.insert('reviews', event), 'Review already updated.', 409);
    res.json({ ok: true });
  });
  app.put('/api/settings', async (req, res) => {
    const b = req.body;
    const goal = {
      unit: choice(b.unit, ['attempts', 'reviews', 'minutes'], 'goal unit'),
      target: integer(b.target, 1, 1440, 'goal'),
    };
    res.json(safeUser(await save(store, 'users', req.user, { goal, zone: zone(b.zone) })));
  });
  app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint unavailable.' }));
  app.use(express.static(fileURLToPath(new URL('../public/', import.meta.url))));
  app.use((err, req, res, next) => {
    const status = err.status >= 400 && err.status < 500 ? err.status : 503;
    if (status === 503) console.error('CodeTrack request failed', req.method, err.name);
    res.status(status).json({
      error:
        status === 503
          ? 'Service unavailable. Please retry.'
          : err.type === 'entity.parse.failed'
            ? 'Invalid JSON.'
            : err.message,
    });
  });
  return app;
}
