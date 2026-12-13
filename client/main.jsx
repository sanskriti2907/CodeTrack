import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { api, go, date, duration } from './api.js';
import { Practice, History } from './practice.jsx';
import { Pager } from './Pager.jsx';
import './style.css';

function useRoute() {
  const [hash, set] = useState(location.hash);
  useEffect(() => {
    const change = () => set(location.hash);
    addEventListener('hashchange', change);
    return () => removeEventListener('hashchange', change);
  }, []);
  const [page, query] = hash.slice(1).split('?');
  return [page || 'dashboard', Object.fromEntries(new URLSearchParams(query))];
}
function Login({ signedIn }) {
  const [register, setRegister] = useState(false),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setError('');
    setBusy(true);
    try {
      signedIn(
        await api(register ? 'register' : 'login', 'POST', {
          ...fields,
          zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth">
      <section className="authIntro">
        <Brand />
        <div>
          <span className="sectionTag">Practice studio</span>
          <h1>
            Build your <br />
            problem-solving <br />
            practice.
          </h1>
          <p>
            Track your attempts, keep your reasoning, and revisit the questions that need another
            look.
          </p>
        </div>
      </section>
      <section className="authPanel">
        <form onSubmit={submit}>
          <h2>{register ? 'Create your account' : 'Welcome back'}</h2>
          {register && (
            <label>
              Name
              <input name="name" autoComplete="name" required maxLength="64" />
            </label>
          )}
          <label>
            Email
            <input type="email" name="email" autoComplete="email" required />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete={register ? 'new-password' : 'current-password'}
              minLength="10"
              maxLength="128"
              required
            />
          </label>
          {register && <small>Use 10–128 characters.</small>}
          {error && <p role="alert">{error}</p>}
          <button className="primary" disabled={busy}>
            {busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}
          </button>
          <button
            type="button"
            className="link"
            onClick={() => {
              setRegister(!register);
              setError('');
            }}
          >
            {register ? 'Sign in to an existing account' : 'Create an account'}
          </button>
        </form>
      </section>
    </main>
  );
}
function Brand() {
  return (
    <div className="brand">
      <b aria-hidden="true">⌁</b> CodeTrack
    </div>
  );
}
const nav = [
  ['dashboard', 'Overview', '◫'],
  ['library', 'Question bank', '≡'],
  ['progress', 'Progress', '▥'],
  ['revision', 'Revision', '↻'],
  ['history', 'Attempts', '◷'],
  ['settings', 'Settings', '⚙'],
];
function QuestionButton({ id, titles, revision = false }) {
  return (
    <button
      className="link"
      onClick={() => go('practice', { id, ...(revision ? { review: 1 } : {}) })}
    >
      {titles[id] || id}
    </button>
  );
}
function Dashboard({ s, user }) {
  const pick = s.next,
    review = s.due.some((r) => r.qid === pick) || s.brush.includes(pick);
  return (
    <>
      <header>
        <span className="sectionTag">Practice studio</span>
        <h1>Overview</h1>
        <p>Your practice, progress and next review.</p>
      </header>
      <div className="metrics">
        {[
          ['Daily goal', s.goalDone + ' / ' + user.goal.target, user.goal.unit + ' today'],
          ['Current streak', s.streak, 'active days'],
          ['Due for revision', s.due.length, 'questions'],
          ['Questions practised', Object.keys(s.flags).length, 'unique questions'],
        ].map(([label, value, unit]) => (
          <article key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
            <small>{unit}</small>
          </article>
        ))}
      </div>
      {pick && (
        <section className="feature">
          <span className="sectionTag">
            {review ? 'Recommended review' : 'Recommended practice'}
          </span>
          <h2>{s.titles[pick]}</h2>
          <button
            className="light"
            onClick={() => go('practice', { id: pick, ...(review ? { review: 1 } : {}) })}
          >
            Open question ↗
          </button>
        </section>
      )}
      <section>
        <div className="sectionHead">
          <h2>Recent attempts</h2>
          <a href="#history">View all</a>
        </div>
        {!s.recent.length ? (
          <p className="empty">Your completed attempts will appear here.</p>
        ) : (
          s.recent.map((a) => (
            <div className="row" key={a._id}>
              <QuestionButton id={a.qid} titles={s.titles} />
              <span>
                {a.outcome} · {a.help === 'None' ? 'No help' : a.help}
              </span>
            </div>
          ))
        )}
      </section>
      <section>
        <div className="sectionHead">
          <h2>Learning path</h2>
          <a href="#progress">View progress</a>
        </div>
        <p>Follow the catalogue order or choose any topic.</p>
        {s.topics.map((t) => (
          <div className="row" key={t.name}>
            <button className="link" onClick={() => go('library', { topic: t.name })}>
              {t.name}
            </button>
            <span>
              {t.solved} solved · {t.provisional ? 'Provisional mastery' : t.score + ' / 100'}
              {t.independentChange > 0
                ? ' · Independent solves up ' +
                  t.independentChange +
                  ' percentage points (last 3 vs previous 3)'
                : ''}
              {t.reasons.length ? ' · ' + t.reasons.join(', ') : ''}
            </span>
          </div>
        ))}
      </section>
      {!!s.open.length && (
        <section>
          <h2>Unfinished attempts</h2>
          {s.open.map((a) => (
            <div className="row" key={a._id}>
              <span>{s.titles[a.qid]}</span>
              <button onClick={() => go('practice', { id: a.qid, attempt: a._id })}>
                Resume attempt
              </button>
            </div>
          ))}
        </section>
      )}
    </>
  );
}
function Library({ s, params }) {
  const [filters, set] = useState({
    topic: params.topic || '',
    pattern: params.pattern || '',
    difficulty: '',
    status: '',
    collection: 'All',
    search: '',
    page: 1,
  });
  const [rows, setRows] = useState(null),
    [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    setError('');
    setRows(null);
    api('questions?' + new URLSearchParams(filters))
      .then((r) => live && setRows(r))
      .catch((e) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [filters]);
  const update = (k, v) => set((f) => ({ ...f, page: 1, [k]: v }));
  return (
    <>
      <header>
        <h1>Question bank</h1>
        <p>Browse the catalogue by topic, pattern and collection.</p>
      </header>
      <div className="filters">
        <label>
          Search
          <input
            value={filters.search}
            onChange={(e) => update('search', e.target.value)}
            placeholder="Question title"
          />
        </label>
        {Object.entries({
          topic: s.topics.map((t) => t.name),
          pattern: s.patterns.map((t) => t.name),
          difficulty: ['Easy', 'Medium', 'Hard'],
          status: ['Not started', 'Attempted', 'Solved', 'Needs revision'],
        }).map(([k, values]) => (
          <label key={k}>
            {k}
            <select value={filters[k]} onChange={(e) => update(k, e.target.value)}>
              <option value="">All</option>
              {values.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className="tabs" aria-label="Collection">
        {['All', '10', '30', '100'].map((c) => (
          <button
            aria-pressed={c === filters.collection}
            key={c}
            onClick={() => update('collection', c)}
          >
            {c === 'All' ? 'All questions' : 'Top ' + c}
          </button>
        ))}
      </div>
      {error ? (
        <p role="alert">
          {error} <button onClick={() => set((f) => ({ ...f }))}>Retry search</button>
        </p>
      ) : !rows ? (
        <p role="status">Loading questions…</p>
      ) : (
        <>
          <small>{rows.total} available</small>
          {!rows.total && <p className="empty">No questions match these filters.</p>}
          {rows.items.map((q) => (
            <article className="qrow" key={q.id}>
              <div>
                <QuestionButton id={q.id} titles={s.titles} />
                <small>
                  {q.topics.join(' · ')} / {q.patterns.join(' · ')}
                </small>
              </div>
              <span className={'difficulty ' + q.difficulty}>{q.difficulty}</span>
              <span>{q.status}</span>
              <a href={q.url} target="_blank" rel="noreferrer">
                {q.platform} ↗
              </a>
            </article>
          ))}
          <Pager rows={rows} change={(n) => update('page', n)} />
        </>
      )}
    </>
  );
}

function Progress({ s, user }) {
  const [key, set] = useState('topics');
  return (
    <>
      <header>
        <h1>Progress</h1>
        <p>Review evidence by topic or pattern.</p>
      </header>
      <div className="tabs">
        {['topics', 'patterns'].map((k) => (
          <button key={k} aria-pressed={key === k} onClick={() => set(k)}>
            {k}
          </button>
        ))}
      </div>
      {s[key].map((t) => (
        <details key={t.name}>
          <summary>
            {t.name}
            <strong>{t.provisional ? 'Provisional' : t.score + ' / 100'}</strong>
          </summary>
          <p>
            {t.recommendation} {t.reasons.join(' · ')}
          </p>
          <p>
            {t.total} available · {t.unique} attempted · {t.solved} solved · {t.independent}{' '}
            independently · {t.assisted} with help · {t.attempts} attempts · {t.due} due
          </p>
          <p>
            Average active time {t.avgMs === null ? '—' : duration(t.avgMs)} · Last practice{' '}
            {t.last ? date(t.last, user.zone) : '—'}
          </p>
          <p>
            {Object.entries(t.components)
              .map(([k, v]) => k + ' ' + (v ?? '—'))
              .join(' · ')}
          </p>
          {t.provisional && (
            <small>
              Needs {s.settings.minimumUnique} distinct questions, a non-Easy question, timed
              evidence and delayed recall.
            </small>
          )}
          <button
            onClick={() => go('library', { [key === 'topics' ? 'topic' : 'pattern']: t.name })}
          >
            Browse questions
          </button>
        </details>
      ))}
      <h2>Daily trends</h2>
      {!s.trends.length ? (
        <p className="empty">Complete an attempt to start your activity history.</p>
      ) : (
        s.trends.map((t) => (
          <div className="row" key={t.day}>
            <b>{t.day}</b>
            <span>
              {t.attempts} attempts · {t.minutes} active min · {t.independentRate}% independent ·{' '}
              {t.retentionRate === null ? 'No reviews' : t.retentionRate + '% review success'}
            </span>
          </div>
        ))
      )}
    </>
  );
}
function Revision({ s, user, run }) {
  const queued = new Set([...s.due, ...s.upcoming].map((item) => item.qid));
  return (
    <>
      <header>
        <h1>Revision</h1>
        <p>Review due questions and revisit weak patterns.</p>
      </header>
      {[
        ['Due now', s.due],
        ['Upcoming', s.upcoming],
      ].map(([title, rows]) => (
        <section key={title}>
          <h2>
            {title} <small>{rows.length}</small>
          </h2>
          {!rows.length && <p className="empty">No questions in this queue.</p>}
          {rows.map((r) => (
            <div className="row" key={r.qid}>
              <div>
                <QuestionButton id={r.qid} titles={s.titles} revision />
                <small>
                  {s.brush.includes(r.qid) && 'Medium brush-up · '}
                  {r.reason} · {date(r.due, user.zone)}
                </small>
              </div>
              {title === 'Due now' && (
                <div className="actions">
                  {['postpone', 'skip'].map((action) => (
                    <button
                      key={action}
                      onClick={() => run(() => api('reviews/' + r.qid, 'POST', { action }))}
                    >
                      {action}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </section>
      ))}
      <section>
        <h2>Medium brush-up</h2>
        <p>
          {s.brush.length} selected from {s.available} suitable questions in weak topics.
        </p>
        {s.brush
          .filter((id) => !queued.has(id))
          .map((id) => (
            <div key={id}>
              <QuestionButton id={id} titles={s.titles} revision />
            </div>
          ))}
      </section>
    </>
  );
}
function Settings({ user, run, setUser }) {
  const [ok, setOk] = useState(false);
  return (
    <>
      <header>
        <h1>Settings</h1>
        <p>Choose what counts toward your daily target.</p>
      </header>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const b = Object.fromEntries(new FormData(e.currentTarget));
          run(async () => {
            setUser(await api('settings', 'PUT', { ...b, target: Number(b.target) }));
            setOk(true);
          });
        }}
      >
        <label>
          Daily target
          <input
            type="number"
            name="target"
            defaultValue={user.goal.target}
            required
            min="1"
            max="1440"
          />
        </label>
        <label>
          Goal unit
          <select name="unit" defaultValue={user.goal.unit}>
            <option value="attempts">Completed attempts</option>
            <option value="minutes">Active minutes</option>
            <option value="reviews">Completed revisions</option>
          </select>
        </label>
        <label>
          Time zone
          <input name="zone" defaultValue={user.zone} required />
        </label>
        <button className="primary">Save settings</button>
        {ok && <p role="status">Settings saved.</p>}
      </form>
    </>
  );
}
function App() {
  const [user, setUser] = useState(undefined),
    [s, setSummary] = useState(null),
    [error, setError] = useState(''),
    [epoch, setEpoch] = useState(0);
  const [page, params] = useRoute();
  const reload = () => setEpoch((v) => v + 1);
  useEffect(() => {
    if (!user?.email) return;
    const refresh = () => {
      if (document.visibilityState === 'visible') reload();
    };
    const timer = setInterval(refresh, 60000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [user?.email]);
  useEffect(() => {
    let live = true;
    api('me')
      .then((v) => live && setUser(v))
      .catch((e) => {
        if (!live) return;
        if (e.status === 401) setUser(null);
        else setError(e.message);
      });
    return () => {
      live = false;
    };
  }, [epoch]);
  useEffect(() => {
    if (!user?.email) return;
    let live = true;
    api('summary')
      .then((v) => live && setSummary({ ...v, offset: v.now - Date.now() }))
      .catch((e) => {
        if (!live) return;
        if (e.status === 401) {
          setSummary(null);
          setUser(null);
        } else setError(e.message);
      });
    return () => {
      live = false;
    };
  }, [user?.email, epoch]);
  async function run(fn) {
    setError('');
    try {
      await fn();
      reload();
    } catch (e) {
      setError(e.message);
      if (e.status === 401) {
        setUser(null);
        setSummary(null);
      }
    }
  }
  const retry = (
    <p role="alert">
      {error}{' '}
      <button
        onClick={() => {
          setError('');
          reload();
        }}
      >
        Retry
      </button>
    </p>
  );
  if (user === undefined) return <main>{error ? retry : 'Opening CodeTrack…'}</main>;
  if (!user)
    return (
      <Login
        signedIn={(v) => {
          setError('');
          setSummary(null);
          setUser(v);
          go('dashboard');
          reload();
        }}
      />
    );
  const views = s && {
    dashboard: <Dashboard s={s} user={user} />,
    library: <Library key={JSON.stringify(params)} s={s} params={params} />,
    progress: <Progress s={s} user={user} />,
    revision: <Revision s={s} user={user} run={run} />,
    practice: <Practice key={JSON.stringify(params)} params={params} s={s} reload={reload} />,
    history: <History s={s} user={user} reload={reload} />,
    settings: <Settings user={user} run={run} setUser={setUser} />,
  };
  return (
    <div className="shell">
      <a
        className="skip"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main-content').focus();
        }}
      >
        Skip to content
      </a>
      <aside>
        <Brand />
        <nav>
          {nav.map(([id, label, icon]) => (
            <a key={id} href={'#' + id} aria-current={page === id ? 'page' : undefined}>
              <span aria-hidden="true">{icon}</span>
              {label}
            </a>
          ))}
        </nav>
        <footer>
          <b>{user.name}</b>
          <button
            onClick={() =>
              run(async () => {
                await api('logout', 'POST', {});
                setUser(null);
                setSummary(null);
                go('dashboard');
              })
            }
          >
            Sign out
          </button>
        </footer>
      </aside>
      <main id="main-content" tabIndex="-1">
        {error && retry}
        {views ? (views[page] ?? views.dashboard) : <p role="status">Loading your practice…</p>}
      </main>
    </div>
  );
}
createRoot(document.getElementById('root')).render(<App />);
