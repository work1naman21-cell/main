import React from 'react';
import clsx from 'clsx';

export function DataTable({
  headers,
  children
}: {
  headers: React.ReactNode[];
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white/80 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
      <div className="max-h-[70vh] overflow-auto">
        <table className="min-w-full border-separate border-spacing-0 text-sm">
          <thead className="sticky top-0 z-10 bg-slate-50/90 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 backdrop-blur dark:bg-slate-900/90 dark:text-slate-400">
            <tr>
              {headers.map((h, i) => (
                <th
                  key={i}
                  className={clsx(
                    'border-b border-slate-200 px-4 py-2.5 dark:border-slate-800',
                    i === 0 && 'pl-5',
                    i === headers.length - 1 && 'pr-5'
                  )}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {children}
          </tbody>
        </table>
      </div>
    </div>
  );
}


