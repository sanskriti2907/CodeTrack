import React from 'react';
export function Pager({ rows, change }) {
  return rows.total > rows.size ? (
    <div className="actions">
      <button disabled={rows.page === 1} onClick={() => change(rows.page - 1)}>
        Previous
      </button>
      <span>
        Page {rows.page} of {Math.ceil(rows.total / rows.size)}
      </span>
      <button disabled={rows.page * rows.size >= rows.total} onClick={() => change(rows.page + 1)}>
        Next
      </button>
    </div>
  ) : null;
}
