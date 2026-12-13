import React, { useEffect, useRef, useState } from 'react';
import { api, date, duration, go } from './api.js';
import { Difficulty, Icon } from './ui.jsx';
import { Pager } from './Pager.jsx';
const prompts = [
  'What was my initial observation?',
  'What approach did I choose?',
  'Why does this approach work?',
  'What mistake did I make?',
  'What should I remember next time?',
];
function OutcomeForm({
  send,
  initial = {},
  manual = false,
  label = 'Complete attempt',
  busy = false,
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const b = Object.fromEntries(new FormData(e.currentTarget));
        send({ ...b, ...(manual ? { minutes: Number(b.minutes) } : {}) });
      }}
    >
      <div className="fields">
        <label>
          Outcome
          <select name="outcome" defaultValue={initial.outcome || 'Solved'}>
            {['Solved', 'Not solved', 'Abandoned'].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Assistance
          <select name="help" defaultValue={initial.help || 'None'}>
            {['None', 'Small hint', 'Major hint', 'Editorial', 'Video', 'Other'].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      </div>
      {manual && (
        <label>
          Active minutes
          <input name="minutes" type="number" min="0" max="10080" required />
        </label>
      )}
      <label>
        Mistake category (optional)
        <input name="mistake" maxLength="80" defaultValue={initial.mistake} />
      </label>
      <label>
        Reflection (optional)
        <textarea name="reflection" maxLength="2000" defaultValue={initial.reflection} />
      </label>
      <button className="primary" disabled={busy}>
        {label}
      </button>
    </form>
  );
}
function Notes({ qid }) {
  const [note, set] = useState(null),
    [error, setError] = useState(''),
    [message, setMessage] = useState(''),
    [busy, setBusy] = useState(false);
  async function load() {
    setError('');
    try {
      set(await api('notes/' + qid));
    } catch (e) {
      setError(e.message);
    }
  }
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      set(
        await api('notes/' + qid, 'PUT', {
          fields: note.fields,
          tags: note.tags,
          version: note.version,
        }),
      );
      setMessage('Notes saved.');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel notes">
      <h2>Intuition notes</h2>
      {!note ? (
        <>
          <p>Recall the approach and why it works.</p>
          <button onClick={load}>Reveal or write my notes</button>
        </>
      ) : (
        <form onSubmit={save}>
          {prompts.map((p, i) => (
            <label key={p}>
              {p}
              <textarea
                value={note.fields[i]}
                maxLength="3000"
                onChange={(e) => {
                  set({
                    ...note,
                    fields: note.fields.map((v, j) => (j === i ? e.target.value : v)),
                  });
                  setMessage('');
                }}
              />
            </label>
          ))}
          <label>
            Tags (optional)
            <input
              value={note.tags}
              maxLength="150"
              onChange={(e) => set({ ...note, tags: e.target.value })}
            />
          </label>
          <button disabled={busy}>Save notes</button>
        </form>
      )}
      {message && <p role="status">{message}</p>}
      {error && (
        <p role="alert">
          {error} <button onClick={load}>Reload saved notes</button>
        </p>
      )}
    </section>
  );
}
export function Practice({ params, s, reload }) {
  const qid = params.id,
    [q, setQ] = useState(null),
    [a, setA] = useState(null),
    [ready, setReady] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [mode, setMode] = useState('timer');
  const [now, setNow] = useState(Date.now()),
    [retry, setRetry] = useState(0);
  const requestId = useRef(crypto.randomUUID());
  const offset = s.offset ?? 0;
  useEffect(() => {
    let live = true;
    setReady(false);
    setError('');
    const open = params.attempt || s.open.find((x) => x.qid === qid)?._id;
    Promise.all([
      api('questions/' + encodeURIComponent(qid)),
      open ? api('attempts/' + encodeURIComponent(open)) : null,
    ])
      .then(([item, attempt]) => {
        if (!live) return;
        if (attempt && attempt.qid !== qid) throw new Error('Attempt belongs to another question.');
        setQ(item);
        setA(attempt);
        setReady(true);
      })
      .catch((e) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [qid, params.attempt, retry]);
  useEffect(() => {
    if (a?.state !== 'running') return;
    setNow(Date.now() + offset);
    const timer = setInterval(() => setNow(Date.now() + offset), 200);
    return () => clearInterval(timer);
  }, [a?.state, offset]);
  async function act(fn) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const item = await fn();
      setA(item);
      setNow(Date.now() + offset);
      reload();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function start() {
    act(async () => {
      const item = await api('attempts', 'POST', {
        id: requestId.current,
        qid,
        mode,
        revision: params.review === '1',
      });
      go('practice', {
        id: qid,
        attempt: item._id,
        ...(params.back ? { back: params.back } : {}),
        ...(item.revision ? { review: 1 } : {}),
      });
      return item;
    });
  }
  function change(action, fields = {}) {
    act(() => api('attempts/' + a._id, 'POST', { action, version: a.version, ...fields }));
  }
  const waiting = a?.state === 'running' && now < a.since;
  const active = a ? a.elapsed + (a.state === 'running' ? Math.max(0, now - a.since) : 0) : 0;
  return (
    <>
      {error && (
        <p role="alert">
          {error} <button onClick={() => setRetry((v) => v + 1)}>Reload question</button>
        </p>
      )}
      {!ready ? (
        <p role="status" className="loading">
          Loading question…
        </p>
      ) : (
        <>
          <header className="problem">
            <a href={params.back?.startsWith('library?') ? '#' + params.back : '#library'}>
              ← Question bank
            </a>
            <h1>{q.title}</h1>
            <div className="tags">
              <Difficulty value={q.difficulty} />
              {[...new Set([...q.topics, ...q.patterns])].map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <a href={q.url} rel="noreferrer" target="_blank">
              Open on {q.platform} ↗
            </a>
            {q.platform === 'LeetCode' && (
              <small>
                If the link has moved,{' '}
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={'https://leetcode.com/problemset/?search=' + encodeURIComponent(q.title)}
                >
                  find the question by title
                </a>
                .
              </small>
            )}
          </header>
          <div className="workspace">
            <section className="panel attempt">
              <h2>
                {(a?.revision ?? params.review === '1') ? 'Revision attempt' : 'Practice attempt'}
              </h2>
              {!a ? (
                <>
                  {q.active ? (
                    <>
                      <label>
                        Timing
                        <select value={mode} onChange={(e) => setMode(e.target.value)}>
                          <option value="timer">Countdown timer</option>
                          <option value="manual">Manually timed</option>
                          <option value="untimed">Untimed</option>
                        </select>
                      </label>
                      <button className="primary" disabled={busy} onClick={start}>
                        Start attempt
                      </button>
                    </>
                  ) : (
                    <p>This question is retired. Your history and notes are available.</p>
                  )}
                </>
              ) : a.state === 'completed' ? (
                <>
                  <p role="status">
                    Attempt saved · {a.outcome} · {a.help === 'None' ? 'No help' : a.help} ·{' '}
                    {a.mode === 'untimed' ? 'Untimed' : duration(a.elapsed)}
                  </p>
                  {q.active && (
                    <button
                      onClick={() => {
                        requestId.current = crypto.randomUUID();
                        setA(null);
                      }}
                    >
                      Start another attempt
                    </button>
                  )}
                </>
              ) : (
                <>
                  {a.mode === 'timer' && (
                    <div className="clock">
                      <small role="status">
                        <Icon name="clock" />
                        {waiting ? 'Countdown' : a.state === 'paused' ? 'Paused' : 'Running'}
                      </small>
                      <strong>
                        {waiting ? Math.ceil((a.since - now) / 1000) : duration(active)}
                      </strong>
                      <button
                        disabled={busy || waiting}
                        onClick={() => change(a.state === 'paused' ? 'resume' : 'pause')}
                      >
                        {a.state === 'paused' ? 'Resume' : 'Pause'}
                      </button>
                    </div>
                  )}
                  {a.state === 'running' &&
                    !waiting &&
                    active >= s.settings.stuckMinutes[q.difficulty] * 60000 && (
                      <div className="hint">
                        <p>
                          Taking a while? Revisit the examples or constraints, or try a hint. You
                          can keep solving.
                        </p>
                        <a
                          target="_blank"
                          rel="noreferrer"
                          href={
                            'https://www.youtube.com/results?search_query=' +
                            encodeURIComponent(q.title + ' intuition approach explanation')
                          }
                        >
                          Find explanation on YouTube ↗
                        </a>
                        <small>Record any help you use below.</small>
                      </div>
                    )}
                  <OutcomeForm
                    key={a._id}
                    manual={a.mode === 'manual'}
                    busy={busy || waiting}
                    send={(b) => change('finish', b)}
                  />
                </>
              )}
            </section>
            <Notes qid={qid} />
          </div>
        </>
      )}
    </>
  );
}
export function History({ s, user, reload }) {
  const [index, setIndex] = useState(1),
    [rows, setRows] = useState(null),
    [edit, setEdit] = useState(null),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let live = true;
    setRows(null);
    api('history?page=' + index)
      .then((v) => live && setRows(v))
      .catch((e) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [index, refresh]);
  async function correct(fields) {
    setBusy(true);
    setError('');
    try {
      await api('attempts/' + edit._id, 'POST', {
        action: 'correct',
        version: edit.version,
        ...fields,
      });
      setEdit(null);
      setRefresh((v) => v + 1);
      reload();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <header>
        <h1>Attempt history</h1>
        <p>Every attempt and reattempt, including recorded assistance.</p>
      </header>
      {error && <p role="alert">{error}</p>}
      {edit ? (
        <section className="panel correction">
          <h2>Correct attempt · {s.titles[edit.qid]}</h2>
          <OutcomeForm initial={edit} send={correct} busy={busy} label="Save correction" />
          <button onClick={() => setEdit(null)}>Cancel</button>
        </section>
      ) : !rows ? (
        <p role="status" className="loading">
          Loading history…
        </p>
      ) : (
        <>
          <div className="results history">
            {rows.items.map((a) => (
              <div className="row" key={a._id}>
                <div>
                  <button
                    className="link"
                    onClick={() => go('practice', { id: a.qid, attempt: a._id })}
                  >
                    {s.titles[a.qid]}
                  </button>
                  <small>
                    {date(a.at, user.zone)} · {a.revision ? 'Revision' : 'Practice'} · {a.mode}{' '}
                    {a.mode !== 'untimed' && duration(a.elapsed)}
                  </small>
                  <p>
                    {a.outcome} · {a.help === 'None' ? 'No help' : a.help}
                    {a.mistake && ' · ' + a.mistake}
                  </p>
                  {a.reflection && <p>{a.reflection}</p>}
                </div>
                <button onClick={() => setEdit(a)}>Correct</button>
              </div>
            ))}
          </div>
          {!rows.total && <p className="empty">No completed attempts yet.</p>}
          <Pager rows={rows} change={setIndex} />
        </>
      )}
    </>
  );
}
