// // src/pages/LoginPage.tsx
// import React, { useEffect, useState } from 'react';
// import { Logo } from '../components/Logo';
// import { Button } from '../components/ui/Button';
// import { Link, useNavigate } from 'react-router-dom';
// import { authAPI } from '../services/api';

// export function LoginPage() {
//   const navigate = useNavigate();
//   const [dark, setDark] = useState(() =>
//     document.documentElement.classList.contains('dark')
//   );

//   // Form state
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   // Role select is now informational only; backend is source of truth
//   const [role, setRole] = useState('Sales Representative');
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');

//   useEffect(() => {
//     if (dark) {
//       document.documentElement.classList.add('dark');
//     } else {
//       document.documentElement.classList.remove('dark');
//     }
//   }, [dark]);

//   // Check if already logged in
//   useEffect(() => {
//     const token = localStorage.getItem('token');
//     if (token) {
//       navigate('/');
//     }
//   }, [navigate]);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError('');
//     setLoading(true);

//     try {
//       const response = await authAPI.login(email, password);
//       const { access_token, user } = response.data;

//       // Store token and full user object from backend
//       localStorage.setItem('token', access_token);
//       localStorage.setItem('user', JSON.stringify(user));

//       // // Redirect based on backend role
//       // if (user.role === 'manager' || user.role === 'admin') {
//       //   navigate('/sales-rep');
//       // } else {
//       //   navigate('/');
//       // }
//       // Simple: always go to dashboard after login
//       navigate('/');

//     } catch (err: any) {
//       console.error('Login error:', err);
//       setError(
//         err.response?.data?.detail ||
//           'Invalid email or password. Please try again.'
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-slate-50 to-slate-100 px-4 text-slate-900 dark:bg-gradient-to-br dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 dark:text-slate-100">
//       <div className="absolute right-4 top-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
//         <span>{dark ? 'Dark' : 'Light'} mode</span>
//         <button
//           type="button"
//           onClick={() => setDark((d) => !d)}
//           className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-600 shadow-sm hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
//         >
//           <span className="h-3 w-3 rounded-full bg-slate-700" />
//         </button>
//       </div>
//       <div className="mx-auto flex w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white/90 shadow-[0_24px_80px_rgba(15,23,42,0.18)] backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
//         <div className="hidden w-1/2 flex-col justify-between border-r border-slate-100 bg-[radial-gradient(circle_at_top,_#E0EAFF,_transparent_55%),radial-gradient(circle_at_bottom,_#DCFCE7,_transparent_55%)] p-8 text-slate-900 dark:border-slate-800 dark:bg-[radial-gradient(circle_at_top,_#4C6FFF33,_transparent_55%),radial-gradient(circle_at_bottom,_#22C55E22,_transparent_55%)] dark:text-slate-100 md:flex">
//           <Logo />
//           <div>
//             <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
//               Win more Upwork deals with ELVIS.
//             </h1>
//             <p className="mt-3 text-sm text-slate-500 dark:text-slate-300">
//               Centralize your Upwork pipeline, assign leads to reps, and track
//               performance in one AI-assisted workspace.
//             </p>
//           </div>
//           <p className="text-[11px] text-slate-500 dark:text-slate-400">
//             © {new Date().getFullYear()} ELVIS. All rights reserved.
//           </p>
//         </div>

//         <div className="flex w-full flex-col justify-center p-8 md:w-1/2">
//           <div className="mb-6 flex items-center justify-between">
//             <div className="md:hidden">
//               <Logo compact />
//             </div>
//             <span className="rounded-full border border-slate-200 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:text-slate-400">
//               Internal Access
//             </span>
//           </div>

//           <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
//             Sign in to ELVIS
//           </h2>
//           <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
//             Use your work email. Your role determines your access (Admin,
//             Manager, Sales).
//           </p>

//           {/* Error message */}
//           {error && (
//             <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
//               {error}
//             </div>
//           )}

//           <form onSubmit={handleSubmit} className="mt-6 space-y-4">
//             <div>
//               <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
//                 Email
//               </label>
//               <input
//                 type="email"
//                 required
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 disabled={loading}
//                 className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
//                 placeholder="you@company.com"
//               />
//             </div>
//             <div>
//               <div className="mb-1.5 flex items-center justify-between">
//                 <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
//                   Password
//                 </label>
//                 <Link
//                   to="/forgot-password"
//                   className="text-[11px] font-medium text-brand-400 hover:text-brand-300"
//                 >
//                   Forgot password?
//                 </Link>
//               </div>
//               <input
//                 type="password"
//                 required
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 disabled={loading}
//                 className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
//                 placeholder="••••••••"
//               />
//             </div>
//             <div>
//               <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
//                 Role
//               </label>
//               <select
//                 value={role}
//                 onChange={(e) => setRole(e.target.value)}
//                 disabled={loading}
//                 className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
//               >
//                 <option>Sales Representative</option>
//                 <option>Sales Manager</option>
//                 <option>Admin</option>
//               </select>
//             </div>

//             <Button
//               type="submit"
//               className="mt-2 w-full justify-center"
//               disabled={loading}
//             >
//               {loading ? 'Signing in...' : 'Sign in'}
//             </Button>
//           </form>

//           <p className="mt-4 text-[11px] text-slate-500 dark:text-slate-400">
//             By continuing you agree to the ELVIS security policy and data
//             handling practices.
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// }


// src/pages/LoginPage.tsx
import React, { useEffect, useState } from 'react';
import { Logo } from '../components/Logo';
import { Button } from '../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

export function LoginPage() {
  const navigate = useNavigate();
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains('dark')
  );

  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [dark]);

  // Check if already logged in
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/');
    }
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authAPI.login(email, password);
      const { access_token, user } = response.data;

      // Store token and full user object from backend
      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify(user));

      // Always go to dashboard; role-based routing handled elsewhere
      navigate('/');
    } catch (err: any) {
      console.error('Login error:', err);
      setError(
        err.response?.data?.detail ||
          'Invalid email or password. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-slate-50 to-slate-100 px-4 text-slate-900 dark:bg-gradient-to-br dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 dark:text-slate-100">
      
      <div className="mx-auto flex w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white/90 shadow-[0_24px_80px_rgba(15,23,42,0.18)] backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
        <div className="hidden w-1/2 flex-col justify-between border-r border-slate-100 bg-[radial-gradient(circle_at_top,_#E0EAFF,_transparent_55%),radial-gradient(circle_at_bottom,_#DCFCE7,_transparent_55%)] p-8 text-slate-900 dark:border-slate-800 dark:bg-[radial-gradient(circle_at_top,_#4C6FFF33,_transparent_55%),radial-gradient(circle_at_bottom,_#22C55E22,_transparent_55%)] dark:text-slate-100 md:flex">
          <Logo />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              Win more Upwork deals with ELVIS.
            </h1>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-300">
              Centralize your Upwork pipeline, assign leads to reps, and track
              performance in one AI-assisted workspace.
            </p>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            © {new Date().getFullYear()} ELVIS. All rights reserved.
          </p>
        </div>

        <div className="flex w-full flex-col justify-center p-8 md:w-1/2">
          <div className="mb-6 flex items-center justify-between">
            <div className="md:hidden">
              <Logo compact />
            </div>
            <span className="rounded-full border border-slate-200 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:text-slate-400">
              Internal Access
            </span>
          </div>

          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Sign in to ELVIS
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Use your work email. Your role determines your access (Admin,
            Manager, Sales).
          </p>

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                placeholder="you@company.com"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 pr-10 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                      />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="mt-2 w-full justify-center"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          <p className="mt-4 text-[11px] text-slate-500 dark:text-slate-400">
            By continuing you agree to the ELVIS security policy and data
            handling practices.
          </p>
        </div>
      </div>
    </div>
  );
}
