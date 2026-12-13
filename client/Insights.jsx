import React, { useEffect, useState } from 'react';
import { api, date, go, duration } from './api.js';
import { Bar, Difficulty, Horizon, Icon, QuestionButton } from './ui.jsx';

// A question due for revision may also have been solved. Count distinct solves across history.
export function useResults(summary, enabled) {
  const [results, setResults] = useState(null);
  const [retry, setRetry] = useState(0);
  const version =
    summary && JSON.stringify([summary.recent.map((a) => [a._id, a.version]), summary.trends]);
  useEffect(() => {
    if (!summary) {
      setResults(null);
      return;
    }
    if (!enabled || results?.version === version) return;
    let live = true;
    setResults(null);
    async function calculate() {
      const solved = new Set(),
        daily = new Map();
      function count(items) {
        for (const a of items) {
          if (a.outcome === 'Solved') {
            solved.add(a.qid);
            daily.set(a.day, (daily.get(a.day) || 0) + 1);
          }
        }
      }
      // The summary contains the five latest completions. A shorter list is already complete.
      if (summary.recent.length < 5) count(summary.recent);
      else
        for (let index = 1; live; index++) {
          const { items, total, size } = await api('history?page=' + index);
          count(items);
          if (index * size >= total) break;
        }
      if (live) setResults({ version, solved: solved.size, daily });
    }
    calculate().catch(() => {
      if (live) setResults({ error: true });
    });
    return () => {
      live = false;
    };
  }, [version, enabled, retry]);
  return [
    results?.error
      ? {
          retry: () => {
            setResults(null);
            setRetry((v) => v + 1);
          },
        }
      : results?.version === version
        ? results
        : null,
    () => setResults(null),
  ];
}
function Score({ item }) {
  return (
    <div className="score">
      {item.provisional ? (
        <small>Provisional</small>
      ) : (
        <>
          <Bar value={item.score} label={item.name + ' mastery'} />
          <b>{item.score}%</b>
        </>
      )}
    </div>
  );
}
export function Dashboard({ s, user, results }) {
  const pick = s.next;
  const due = s.due.find((r) => r.qid === pick);
  const review = Boolean(due) || s.brush.includes(pick);
  const weak = s.topics.filter((t) => t.reasons.length);
  const { goal } = user;
  return (
    <>
      <header className="sectionHead">
        <h1>Overview</h1>
        <time>
          {new Date(s.now).toLocaleDateString(undefined, {
            dateStyle: 'full',
            timeZone: user.zone,
          })}
        </time>
      </header>
      <div className="dashboard">
        <section className="feature">
          <Horizon />
          {s.open.length ? (
            <>
              <span className="eyebrow">In progress</span>
              {s.open.map((a) => (
                <div key={a._id}>
                  <h2>{s.titles[a.qid]}</h2>
                  <p>
                    {a.mode === 'timer'
                      ? a.state === 'running'
                        ? 'Timer running'
                        : 'Timer paused'
                      : 'Unfinished attempt'}
                  </p>
                  <button
                    className="primary"
                    onClick={() => go('practice', { id: a.qid, attempt: a._id })}
                  >
                    Resume attempt <Icon name="arrow" />
                  </button>
                </div>
              ))}
            </>
          ) : pick ? (
            <>
              <span className="eyebrow">
                {review ? 'Recommended review' : 'Recommended practice'}
              </span>
              <h2>{s.titles[pick]}</h2>
              <div className="tags">
                <Difficulty value={s.nextQuestion.difficulty} />
                {s.nextQuestion.topics.join(' · ')}
              </div>
              <p>
                {due?.reason ||
                  (review
                    ? 'Brush up a weak topic'
                    : s.flags[pick]
                      ? 'Revisit this question'
                      : 'Next in your learning path')}
              </p>
              <button
                className="primary"
                onClick={() => go('practice', { id: pick, ...(review ? { review: 1 } : {}) })}
              >
                {review ? 'Start review' : 'Start practice'} <Icon name="arrow" />
              </button>
            </>
          ) : (
            <p>No active questions available.</p>
          )}
        </section>
        <section className="panel daily">
          <div className="sectionHead">
            <h2>Daily target</h2>
            <a href="#settings">Edit</a>
          </div>
          <p className="goalValue">
            <strong>{s.goalDone}</strong> / {goal.target}{' '}
            {goal.target === 1 ? goal.unit.slice(0, -1) : goal.unit}
          </p>
          <Bar value={s.goalDone} max={goal.target} label="Daily target" />
          <div className="stat">
            <Icon name="solved" />
            Problems solved{' '}
            <b>
              {results?.retry ? (
                <button aria-label="Retry loading solved count" onClick={results.retry}>
                  Retry
                </button>
              ) : (
                (results?.solved ?? '…')
              )}
            </b>
          </div>
          <div className="stat">
            <Icon name="streak" />
            Current streak
            <b>
              {s.streak} {s.streak === 1 ? 'day' : 'days'}
            </b>
          </div>
          <a className="stat" href="#revision">
            <Icon name="revision" />
            Revision queue<b>{s.due.length} due</b>
          </a>
        </section>
        <section className="panel topics">
          <div className="sectionHead">
            <h2>Topic mastery</h2>
            <a href="#progress">View progress</a>
          </div>
          <small>Choose a topic to practise it.</small>
          {s.topics.map((t) => (
            <div className="topicRow" key={t.name}>
              <button className="link" onClick={() => go('library', { topic: t.name })}>
                {t.name}
              </button>
              <span>{t.solved} solved</span>
              <Score item={t} />
              {t.independentChange > 0 && (
                <small>
                  Independent solves up {t.independentChange} percentage points over the previous
                  three attempts.
                </small>
              )}
            </div>
          ))}
        </section>
        <div className="sideStack">
          <section className="panel">
            <div className="sectionHead">
              <h2>Recent attempts</h2>
              <a href="#history">View all</a>
            </div>
            {!s.recent.length ? (
              <p className="empty">Your completed attempts will appear here.</p>
            ) : (
              s.recent.map((a) => (
                <div className="row" key={a._id}>
                  <div>
                    <QuestionButton id={a.qid} titles={s.titles} />
                    <small>
                      {a.help === 'None' ? 'No help' : a.help} ·{' '}
                      {a.mode === 'untimed' ? 'Untimed' : duration(a.elapsed)}
                    </small>
                  </div>
                  <span className={a.outcome === 'Solved' ? 'positive' : ''}>{a.outcome}</span>
                </div>
              ))
            )}
          </section>
          <section className="panel">
            <div className="sectionHead">
              <h2>Weak topics</h2>
              <a href="#revision">Review</a>
            </div>
            {!weak.length ? (
              <p className="empty">No recurring difficulties identified yet.</p>
            ) : (
              weak.map((t) => (
                <div className="row" key={t.name}>
                  <div>
                    <button className="link" onClick={() => go('library', { topic: t.name })}>
                      {t.name}
                    </button>
                    <small>{t.reasons.join(' · ')}</small>
                  </div>
                </div>
              ))
            )}
          </section>
        </div>
      </div>
    </>
  );
}
function Rate({ label, value }) {
  return (
    <div className="rate">
      <span>{label}</span>
      {value == null ? (
        <small>—</small>
      ) : (
        <>
          <Bar label={label} value={value} />
          <b>{value}%</b>
        </>
      )}
    </div>
  );
}
export function Progress({ s, user, results }) {
  const [key, set] = useState('topics');
  return (
    <>
      <header>
        <h1>Progress</h1>
        <p>Explore mastery, accuracy and review performance.</p>
      </header>
      <section className="panel trends">
        <div className="sectionHead">
          <h2>Daily performance</h2>
          {results?.retry && <button onClick={results.retry}>Retry accuracy</button>}
        </div>
        {!s.trends.length ? (
          <p className="empty">Complete an attempt to start your activity history.</p>
        ) : (
          <>
            <small>
              Accuracy is the share of completed, non-abandoned attempts solved, including assisted
              solves.
            </small>
            <div
              className="trendList"
              tabIndex={0}
              aria-label="Daily performance history"
              role="region"
            >
              {s.trends.map((t) => (
                <div key={t.day} className="trend">
                  <div>
                    <time>{t.day}</time>
                    <small>
                      {t.attempts} {t.attempts === 1 ? 'attempt' : 'attempts'} · {t.minutes} min ·{' '}
                      {t.reviews} {t.reviews === 1 ? 'review' : 'reviews'}
                    </small>
                  </div>
                  <Rate
                    label="Accuracy"
                    value={
                      results?.daily
                        ? Math.round((100 * (results.daily.get(t.day) || 0)) / t.attempts)
                        : null
                    }
                  />
                  <Rate label="Independent" value={t.independentRate} />
                  <Rate label="Review success" value={t.retentionRate} />
                </div>
              ))}
            </div>
          </>
        )}
      </section>
      <div className="tabs">
        {['topics', 'patterns'].map((k) => (
          <button key={k} aria-pressed={key === k} onClick={() => set(k)}>
            {k === 'topics' ? 'Topics' : 'Patterns'}
          </button>
        ))}
      </div>
      <div className="panel breakdown">
        {s[key].map((t) => (
          <details key={key + t.name}>
            <summary>
              <span>
                {t.name}{' '}
                {t.reasons.length > 0 && <small className="attention">Needs practice</small>}
              </span>
              <Score item={t} />
            </summary>
            <div className="evidence">
              <p>
                {t.recommendation} {t.reasons.join(' · ')}
              </p>
              <div className="componentRates">
                {Object.entries(t.components).map(([k, v]) => (
                  <Rate key={k} label={k === 'time' ? 'Time efficiency' : k} value={v} />
                ))}
              </div>
              <p>
                {t.total} available · {t.unique} attempted · {t.solved} solved · {t.independent}{' '}
                independently · {t.assisted} with help · {t.attempts}{' '}
                {t.attempts === 1 ? 'attempt' : 'attempts'} · {t.due} due
              </p>
              <small>
                Average active time {t.avgMs === null ? '—' : duration(t.avgMs)} · Last practice{' '}
                {t.last ? date(t.last, user.zone) : '—'}
              </small>
              {t.provisional && (
                <small>
                  Needs {s.settings.minimumUnique} distinct questions, a non-Easy question, timed
                  evidence and delayed recall.
                </small>
              )}
              <button
                onClick={() => go('library', { [key === 'topics' ? 'topic' : 'pattern']: t.name })}
              >
                Browse questions <Icon name="arrow" />
              </button>
            </div>
          </details>
        ))}
      </div>
    </>
  );
}
