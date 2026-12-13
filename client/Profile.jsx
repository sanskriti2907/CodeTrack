import React, { useLayoutEffect, useRef, useState } from 'react';

const DAY = 86400000;
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function Profile({ s, user }) {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: user.zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(s.now);
  const [selected, select] = useState(today);
  const [mode, setMode] = useState('Month');
  const [year, month] = selected.split('-').map(Number);
  const annual = mode === 'Year';
  const scroller = useRef(null);
  useLayoutEffect(() => {
    if (!annual) return;
    const container = scroller.current;
    const cell = container.querySelector('[aria-pressed=true]');
    if (cell)
      container.scrollLeft +=
        cell.getBoundingClientRect().left -
        container.getBoundingClientRect().left -
        container.clientWidth / 2;
  }, [annual, selected]);
  const start = Date.UTC(year, annual ? 0 : month - 1, 1);
  const end = annual ? Date.UTC(year + 1, 0, 1) : Date.UTC(year, month, 1);
  const counts = new Map(s.trends.map((t) => [t.day, t.attempts]));
  const days = Array.from({ length: (end - start) / DAY }, (_, i) => iso(start + i * DAY));
  const total = days.reduce((sum, day) => sum + (counts.get(day) || 0), 0);
  const activeDays = days.filter((day) => counts.has(day)).length;
  const period = annual
    ? year
    : new Date(start).toLocaleString(undefined, {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      });
  const earliest = s.trends.at(-1)?.day ?? today;
  function move(direction) {
    const t = Date.UTC(year + (annual ? direction : 0), annual ? 0 : month - 1 + direction, 1);
    select(iso(t) > today ? today : iso(t));
  }
  function navigate(e) {
    const step = {
      ArrowRight: annual ? 7 : 1,
      ArrowLeft: annual ? -7 : -1,
      ArrowDown: annual ? 1 : 7,
      ArrowUp: annual ? -1 : -7,
    }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = iso(Date.parse(selected) + step * DAY);
    if (!days.includes(next) || next > today) return;
    select(next);
    e.currentTarget.querySelector('[data-day="' + next + '"]')?.focus();
  }
  return (
    <>
      <header>
        <h1>Profile</h1>
        <p>
          {user.name} · {user.zone}
        </p>
      </header>
      <section className="activity panel">
        <div className="sectionHead">
          <h2>Submission activity</h2>
          <div className="tabs">
            {['Month', 'Year'].map((v) => (
              <button key={v} aria-pressed={v === mode} onClick={() => setMode(v)}>
                {v}
              </button>
            ))}
          </div>
        </div>
        <p>Completed practice and review attempts recorded in CodeTrack.</p>
        <div className="period">
          <button
            aria-label="Previous period"
            disabled={iso(start) <= earliest.slice(0, annual ? 4 : 7) + (annual ? '-01-01' : '-01')}
            onClick={() => move(-1)}
          >
            ←
          </button>
          <b>{period}</b>
          <button aria-label="Next period" disabled={iso(end) > today} onClick={() => move(1)}>
            →
          </button>
        </div>
        <p>
          <strong>{total}</strong> {total === 1 ? 'submission' : 'submissions'} · {activeDays}{' '}
          active {activeDays === 1 ? 'day' : 'days'}
        </p>
        <div className="calendarScroll" ref={scroller}>
          {annual && (
            <div aria-hidden="true" className="monthMarkers">
              {Array.from(
                { length: Math.ceil((days.length + new Date(start).getUTCDay()) / 7) },
                (_, week) => {
                  const first = days.find(
                    (day, i) =>
                      day.endsWith('-01') &&
                      Math.floor((i + new Date(start).getUTCDay()) / 7) === week,
                  );
                  return (
                    <small key={week}>
                      {first &&
                        new Date(first).toLocaleString(undefined, {
                          month: 'short',
                          timeZone: 'UTC',
                        })}
                    </small>
                  );
                },
              )}
            </div>
          )}
          <div
            className={'calendar ' + (annual ? 'annual' : 'monthly')}
            aria-label={mode + ' submission calendar'}
            role="group"
            onKeyDown={navigate}
          >
            {!annual && weekdays.map((w) => <small key={w}>{w}</small>)}
            {Array.from({ length: new Date(start).getUTCDay() }, (_, i) => (
              <i aria-hidden="true" key={i} />
            ))}
            {days.map((day) => {
              const count = counts.get(day) || 0;
              const label = day + ' · ' + count + (count === 1 ? ' submission' : ' submissions');
              return (
                <button
                  key={day}
                  data-day={day}
                  data-level={Math.min(count, 4)}
                  disabled={day > today}
                  tabIndex={day === selected ? 0 : -1}
                  aria-pressed={day === selected}
                  aria-label={label}
                  title={label}
                  onClick={() => select(day)}
                >
                  {annual ? '' : Number(day.slice(-2))}
                </button>
              );
            })}
          </div>
        </div>
        <div className="legend" aria-label="Intensity ranges from zero to four or more attempts">
          0{' '}
          {[0, 1, 2, 3, 4].map((n) => (
            <i key={n} data-level={n} />
          ))}{' '}
          4+
        </div>
        <p className="dayDetail" aria-live="polite">
          {selected} · {counts.get(selected) || 0}{' '}
          {counts.get(selected) === 1 ? 'submission' : 'submissions'}
        </p>
      </section>
    </>
  );
}
