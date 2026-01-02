import React from 'react';
import clsx from 'clsx';

export function Card({
  children,
  className
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={clsx(
        'rounded-xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/80',
        className
      )}
    >
      {children}
    </div>
  );
}


