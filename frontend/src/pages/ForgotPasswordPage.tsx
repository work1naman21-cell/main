import React, { useEffect, useState } from 'react';
import { Button } from '../components/ui/Button';
import { Logo } from '../components/Logo';

export function ForgotPasswordPage() {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains('dark')
  );

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [dark]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="absolute right-4 top-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>{dark ? 'Dark' : 'Light'} mode</span>
        <button
          type="button"
          onClick={() => setDark((d) => !d)}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-600 shadow-sm hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <span className="h-3 w-3 rounded-full bg-slate-700" />
        </button>
      </div>
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white/90 p-8 shadow-2xl backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
        <Logo />
        <h2 className="mt-6 text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          Reset password
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          We&apos;ll email you a secure link to reset your password.
        </p>
        <form className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Work email
            </label>
            <input
              type="email"
              required
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
              placeholder="you@company.com"
            />
          </div>
          <Button type="submit" className="w-full justify-center">
            Send reset link
          </Button>
        </form>
      </div>
    </div>
  );
}


