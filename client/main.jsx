import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { api, go, date } from './api.js';
import { Practice, History } from './practice.jsx';
import { Pager } from './Pager.jsx';
import './style.css';
import { Profile } from './Profile.jsx';
import { Brand, Horizon, Icon, Difficulty, QuestionButton } from './ui.jsx';
import { Dashboard, Progress, useResults } from './Insights.jsx';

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
        <Horizon />
        <div>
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
const nav = [
  ['dashboard', 'Overview'],
  ['library', 'Question bank'],
  ['progress', 'Progress'],
  ['revision', 'Revision'],
  ['history', 'Attempts'],
  ['profile', 'Profile'],
  ['settings', 'Settings'],
];
function Library({ s, params }) {
  const [filters, set] = useState({
    topic: params.topic || '',
    pattern: params.pattern || '',
    difficulty: params.difficulty || '',
    status: params.status || '',
    collection: params.collection || 'All',
    search: params.search || '',
    page: Number(params.page) || 1,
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
  function change(next) {
    history.replaceState(null, '', '#library?' + new URLSearchParams(next));
    set(next);
  }
  const update = (k, v) => change({ ...filters, page: 1, [k]: v });
  const restorePosition = useRef(params.position);
  useEffect(() => {
    if (rows && restorePosition.current) {
      window.scrollTo(0, Number(restorePosition.current));
      restorePosition.current = null;
    }
  }, [rows]);

  return (
    <>
      <header>
        <h1>Question bank</h1>
        <p>Browse the catalogue by topic, pattern and collection.</p>
      </header>
      <div className="filters panel">
        <label>
          Search
          <input
            value={filters.search}
            onChange={(e) => update('search', e.target.value)}
            maxLength="150"
            placeholder="Question title"
          />
        </label>
        <details className="filterPanel">
          <summary>
            Filters (
            {
              [filters.topic, filters.pattern, filters.status, filters.difficulty].filter(Boolean)
                .length
            }
            )
          </summary>
          <div className="filterBody">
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
            <button
              onClick={() =>
                change({
                  topic: '',
                  pattern: '',
                  difficulty: '',
                  status: '',
                  search: '',
                  collection: 'All',
                  page: 1,
                })
              }
            >
              Reset filters
            </button>
          </div>
        </details>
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
        <p role="status" className="loading">
          Loading questions…
        </p>
      ) : (
        <>
          <small role="status">{rows.total} available</small>
          <div className="results">
            {!rows.total && <p className="empty">No questions match these filters.</p>}
            {rows.items.map((q) => (
              <article className="qrow" key={q.id}>
                <div>
                  <button
                    className="link"
                    onClick={() => {
                      const back =
                        'library?' + new URLSearchParams({ ...filters, position: window.scrollY });
                      history.replaceState(null, '', '#' + back);
                      go('practice', { id: q.id, back });
                    }}
                  >
                    {q.title}
                  </button>
                  <small>
                    {q.topics.join(' · ')} / {q.patterns.join(' · ')}
                  </small>
                </div>
                <Difficulty value={q.difficulty} />
                <span>{q.status}</span>
                <a href={q.url} target="_blank" rel="noreferrer">
                  {q.platform} ↗
                </a>
              </article>
            ))}
          </div>
          <Pager rows={rows} change={(n) => update('page', n)} />
        </>
      )}
    </>
  );
}

function Revision({ s, user, run }) {
  const [changed, setChanged] = useState(null);
  const rescheduled = s.upcoming.find((item) => item.qid === changed);
  const queued = new Set([...s.due, ...s.upcoming].map((item) => item.qid));
  return (
    <>
      <header>
        <h1>Revision</h1>
        <p>Review due questions and revisit weak patterns.</p>
        {rescheduled && (
          <p role="status">
            {s.titles[changed]} · next review {date(rescheduled.due, user.zone)}
          </p>
        )}
      </header>
      {[
        ['Due now', s.due],
        ['Upcoming', s.upcoming],
      ].map(([title, rows]) => (
        <section key={title} className="panel queue">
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
                      onClick={() =>
                        run(async () => {
                          await api('reviews/' + r.qid, 'POST', { action });
                          setChanged(r.qid);
                        })
                      }
                    >
                      {action === 'skip' ? 'Skip 1 day' : 'Postpone 2 days'}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </section>
      ))}
      <section className="panel brush">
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
        className="panel settings"
        onChange={() => setOk(false)}
        onSubmit={(e) => {
          e.preventDefault();
          const b = Object.fromEntries(new FormData(e.currentTarget));
          run(async () => {
            setUser(await api('settings', 'PUT', { ...b, target: Number(b.target) }));
            setOk(true);
          });
        }}
      >
        <h2>Daily goal</h2>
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
        <small>
          Your time zone sets the day boundary for future activity. Completed practice and reviews
          count toward your streak.
        </small>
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
  const [results, invalidateResults] = useResults(s, page === 'dashboard' || page === 'progress');
  const [collapsed, collapse] = useState(false);
  const [menu, setMenu] = useState(false);
  const trigger = useRef(null);
  const routeLabel = nav.find(([id]) => id === page)?.[1] || 'Practice';
  useEffect(() => {
    setMenu(false);
    document.title = routeLabel + ' | CodeTrack';
    document.getElementById('main-content')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [page]);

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
        if (e.status === 401) {
          setUser(null);
          setSummary(null);
        } else setError(e.message);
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
    dashboard: <Dashboard s={s} user={user} results={results} />,
    library: <Library key={JSON.stringify(params)} s={s} params={params} />,
    progress: <Progress s={s} user={user} results={results} />,
    revision: <Revision s={s} user={user} run={run} />,
    practice: <Practice key={JSON.stringify(params)} params={params} s={s} reload={reload} />,
    history: (
      <History
        s={s}
        user={user}
        reload={() => {
          invalidateResults();
          reload();
        }}
      />
    ),
    profile: <Profile s={s} user={user} />,
    settings: <Settings user={user} run={run} setUser={setUser} />,
  };
  return (
    <div
      className={'shell' + (collapsed ? ' compact' : '') + (menu ? ' menuOpen' : '')}
      onKeyDown={(e) => {
        if (menu && e.key === 'Escape') {
          setMenu(false);
          trigger.current.focus();
        }
      }}
    >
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
      <div className="mobileBar">
        <Brand />
        <button
          ref={trigger}
          aria-expanded={menu}
          aria-controls="rail"
          onClick={() => setMenu(!menu)}
        >
          <Icon name="menu" /> Menu
        </button>
      </div>
      <aside id="rail">
        <Brand />
        <nav aria-label="Main">
          {nav.map(([id, label]) => (
            <a
              key={id}
              href={'#' + id}
              aria-label={label}
              title={label}
              onClick={() => setMenu(false)}
              aria-current={
                page === id
                  ? 'page'
                  : page === 'practice' && id === (params.review === '1' ? 'revision' : 'library')
                    ? 'location'
                    : undefined
              }
            >
              <Icon name={id} />
              <span>{label}</span>
              {id === 'revision' && !!s?.due.length && <b>{s.due.length}</b>}
            </a>
          ))}
        </nav>
        <footer>
          <a
            href="#profile"
            className="account"
            aria-label={'Profile for ' + user.name}
            onClick={() => setMenu(false)}
          >
            <b>{user.name.slice(0, 1).toUpperCase()}</b>
            <span>
              {user.name}
              <small>View profile</small>
            </span>
          </a>
          <button
            aria-label="Sign out"
            title="Sign out"
            onClick={() =>
              run(async () => {
                await api('logout', 'POST', {});
                setMenu(false);
                setUser(null);
                setSummary(null);
                go('dashboard');
              })
            }
          >
            <Icon name="logout" />
            <span>Sign out</span>
          </button>
        </footer>
      </aside>
      <div className="content">
        <div className="topbar">
          <button
            className="toggle"
            aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
            aria-expanded={!collapsed}
            aria-controls="rail"
            onClick={() => collapse(!collapsed)}
          >
            <Icon name="menu" />
          </button>
          <span>Practice Studio</span>
          <span aria-hidden="true">/</span>
          <b>{routeLabel}</b>
          {page !== 'library' && (
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                go('library', { search: e.currentTarget.elements.query.value.trim() });
                e.currentTarget.reset();
              }}
            >
              <Icon name="search" />
              <input
                name="query"
                aria-label="Search question bank"
                placeholder="Search questions"
                maxLength="150"
              />
            </form>
          )}
        </div>
        <main key={page} id="main-content" tabIndex="-1">
          {error && retry}
          {views ? (
            (views[page] ?? views.dashboard)
          ) : (
            <p role="status" className="loading">
              Loading your practice…
            </p>
          )}
        </main>
      </div>
    </div>
  );
}
createRoot(document.getElementById('root')).render(<App />);
