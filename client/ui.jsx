import React, { useEffect, useRef } from 'react';

import { go } from './api.js';

export function QuestionButton({ id, titles, revision = false }) {
  return (
    <button
      className="link"
      onClick={() => go('practice', { id, ...(revision ? { review: 1 } : {}) })}
    >
      {titles[id] || id}
    </button>
  );
}

const paths = {
  dashboard: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  library: 'M4 4h5v16H4z M12 4h4l4 15-4 1z',
  progress: 'M3 3v18h18 M7 15l4-5 4 2 6-7',
  revision: 'M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v5l3 2',
  history: 'M4 6h2m4 0h10M4 12h2m4 0h10M4 18h2m4 0h10',
  settings:
    'M3 7h4m4 0h10M3 17h10m4 0h4 M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  profile: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
  menu: 'M3 5h18M3 12h18M3 19h18',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  solved: 'M21 12a9 9 0 1 1-9-9m-4 8 4 4 9-11',
  streak: 'M13 2c0 7-6 7-5 12-2-1-3-3-3-4-5 16 19 15 14 2-1-3-3-6-6-10Z',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  goal: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  logout: 'M10 4H4v16h6 M9 12h12m-5-5 5 5-5 5',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
};
export function Icon({ name }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function Brand() {
  return (
    <div className="brand">
      <svg
        aria-hidden="true"
        viewBox="0 0 40 40"
        width="35"
        height="35"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.6"
      >
        <circle cx="20" cy="20" r="13" />
        <ellipse cx="20" cy="20" rx="20" ry="6" transform="rotate(-35 20 20)" strokeWidth="2.5" />
        <path d="M28 4h7v7" />
      </svg>
      CodeTrack
    </div>
  );
}
export function Difficulty({ value }) {
  return <span className={'difficulty ' + value}>{value}</span>;
}
export function Bar({ value, max = 100, label }) {
  return <progress aria-label={label} value={Math.min(value, max)} max={max} />;
}

// Render the same static wireframe horizon at the aspect ratio of each panel.
export function Horizon() {
  const canvas = useRef(null);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    function draw() {
      const w = el.clientWidth,
        h = el.clientHeight;
      if (!w || !h) return;
      const scale = Math.min(devicePixelRatio, 2);
      el.width = w * scale;
      el.height = h * scale;
      ctx.scale(scale, scale);
      let seed = 32;
      const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const cx = w * 0.59,
        cy = h * 0.5,
        r = Math.min(h * 0.32, w * 0.19);
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 2.1);
      glow.addColorStop(0, '#35C96B55');
      glow.addColorStop(1, '#35C96B00');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < (w * h) / 1050; i++) {
        ctx.fillStyle = 'rgba(188,255,204,' + (rand() * 0.7 + 0.15) + ')';
        const size = rand() * 1.7;
        ctx.fillRect(rand() * w, rand() * h * 0.8, size, size);
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      const light = ctx.createLinearGradient(0, cy - r, 0, cy + r);
      light.addColorStop(0, '#b2ffbd');
      light.addColorStop(1, '#35C96B');
      ctx.fillStyle = light;
      ctx.fillRect(cx - r, cy - r, 2 * r, 0.83 * r);
      for (let i = 0; i < 15; i++)
        ctx.fillRect(cx - r, cy - r * 0.17 + i * r * 0.08, 2 * r, r * (0.072 - i * 0.0038));
      ctx.restore();
      let prev = [];
      for (let j = 0; j <= 26; j++) {
        const row = [],
          z = j / 26;
        for (let i = -32; i <= 32; i++) {
          const x = (i / 56) * (1 + z * 0.8),
            u = x * 9 + z * 4;
          const ridge =
            0.34 * Math.sin(u) +
            0.17 * Math.sin(u * 2.4 + 1) +
            0.07 * Math.cos(u * 5 - z * 8) +
            0.42;
          const y = 0.71 + z * z * 0.51 - ridge * (0.12 + Math.min(0.36, Math.abs(x - 0.09)));
          row.push([w * (0.5 + x), y * h]);
        }
        ctx.beginPath();
        row.forEach(([x, y]) => ctx.lineTo(x, y));
        ctx.lineTo(2 * w, h);
        ctx.lineTo(-w, h);
        ctx.fillStyle = '#0b160f';
        ctx.fill();
        ctx.beginPath();
        row.forEach(([x, y]) => ctx.lineTo(x, y));
        if (prev.length)
          row.forEach(([x, y], i) => {
            ctx.moveTo(x, y);
            ctx.lineTo(...prev[i]);
          });
        ctx.strokeStyle = 'rgba(98,245,138,' + (0.64 - z * 0.38) + ')';
        ctx.lineWidth = 0.8;
        ctx.stroke();
        prev = row;
      }
    }
    const observer = new ResizeObserver(draw);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return <canvas className="horizon" aria-hidden="true" ref={canvas} />;
}
