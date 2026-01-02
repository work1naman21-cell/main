// // src/components/layout/AppLayout.tsx
// import React, { useEffect, useRef, useState } from 'react';
// import { Logo } from '../Logo';
// import {
//   ChartBarIcon,
//   TableCellsIcon,
//   UserGroupIcon,
//   Cog6ToothIcon,
// } from '@heroicons/react/24/outline';
// import { Link, NavLink, useNavigate } from 'react-router-dom';

// type Role = 'admin' | 'manager' | 'rep';

// const navItems = [
//   { label: 'Dashboard', to: '/', icon: ChartBarIcon },
//   { label: 'Leads', to: '/leads', icon: TableCellsIcon },
//   { label: 'Sales Representative', to: '/sales-rep', icon: UserGroupIcon },
// ];

// export function AppLayout({
//   children,
//   breadcrumb,
//   pageTitle,
//   actions,
// }: {
//   children: React.ReactNode;
//   breadcrumb?: React.ReactNode;
//   pageTitle?: string;
//   actions?: React.ReactNode;
// }) {
//   const [dark, setDark] = useState(false);
//   const [userMenuOpen, setUserMenuOpen] = useState(false);
//   const userMenuRef = useRef<HTMLDivElement | null>(null);
//   const navigate = useNavigate();

//   // Get user info from localStorage
//   const [userInfo, setUserInfo] = useState<{ email?: string; role?: Role } | null>(null);

//   useEffect(() => {
//     const userStr = localStorage.getItem('user');
//     if (userStr) {
//       try {
//         setUserInfo(JSON.parse(userStr));
//       } catch (e) {
//         console.error('Failed to parse user info:', e);
//       }
//     }
//   }, []);

//   useEffect(() => {
//     function handleClickOutside(e: MouseEvent) {
//       if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
//         setUserMenuOpen(false);
//       }
//     }
//     document.addEventListener('mousedown', handleClickOutside);
//     return () => document.removeEventListener('mousedown', handleClickOutside);
//   }, []);

//   useEffect(() => {
//     if (dark) {
//       document.documentElement.classList.add('dark');
//     } else {
//       document.documentElement.classList.remove('dark');
//     }
//   }, [dark]);

//   const handleLogout = () => {
//     localStorage.removeItem('token');
//     localStorage.removeItem('user');
//     setUserMenuOpen(false);
//     navigate('/login', { replace: true });
//   };

//   const getUserInitials = () => {
//     if (userInfo?.email) {
//       const parts = userInfo.email.split('@')[0].split('.');
//       if (parts.length >= 2) {
//         return (parts[0][0] + parts[1][0]).toUpperCase();
//       }
//       return userInfo.email.substring(0, 2).toUpperCase();
//     }
//     return 'JD';
//   };

//   const getDisplayName = () => {
//     if (userInfo?.email) {
//       return userInfo.email.split('@')[0];
//     }
//     return 'Jane Doe';
//   };

//   // Filter nav items based on role
//   const filteredNavItems = navItems.filter((item) => {
//     if (item.to === '/sales-rep') {
//       // Only managers and admins see Sales Representative
//       return userInfo?.role === 'manager' || userInfo?.role === 'admin';
//     }
//     return true; // Dashboard & Leads visible to all logged-in roles
//   });

//   return (
//     <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
//       <div className="flex">
//         <aside className="fixed inset-y-0 z-30 hidden w-64 border-r border-slate-200 bg-white/80 px-4 py-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80 lg:flex lg:flex-col">
//           <div className="flex items-center justify-between px-1">
//             <Link to="/">
//               <Logo />
//             </Link>
//           </div>
//           <nav className="mt-8 space-y-1 text-sm font-medium">
//             {filteredNavItems.map((item) => (
//               <NavLink
//                 key={item.to}
//                 to={item.to}
//                 className={({ isActive }) =>
//                   [
//                     'group flex items-center gap-3 rounded-lg px-3 py-2 transition',
//                     isActive
//                       ? 'bg-slate-900 text-slate-50 dark:bg-slate-100 dark:text-slate-900'
//                       : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-50',
//                   ].join(' ')
//                 }
//               >
//                 <item.icon className="h-5 w-5 text-slate-400 group-hover:text-brand-500" />
//                 <span>{item.label}</span>
//               </NavLink>
//             ))}
//           </nav>
//           <div className="mt-auto border-t border-slate-200 pt-4 text-xs text-slate-400 dark:border-slate-800">
//             <p>Logged in as</p>
//             <p className="font-medium text-slate-600 dark:text-slate-200">
//               {userInfo?.email || 'Jane Doe'} ({userInfo?.role || 'rep'})
//             </p>
//           </div>
//         </aside>

//         <div className="flex min-h-screen w-full flex-col lg:pl-64">
//           <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
//             <div className="flex h-14 items-center justify-between px-4 sm:px-6 lg:px-8">
//               <div className="flex items-center gap-3 lg:hidden">
//                 <Link to="/">
//                   <Logo compact />
//                 </Link>
//               </div>
//               <div className="flex flex-1 items-center justify-end gap-4">
//                 <div className="hidden w-full max-w-xs md:block">
//                   <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-500 shadow-sm dark:border-slate-700 dark:bg-slate-900">
//                     <span className="mr-2 text-xs text-slate-400">⌘K</span>
//                     <input
//                       placeholder="Search leads, clients, reps…"
//                       className="w-full bg-transparent outline-none placeholder:text-slate-400"
//                     />
//                   </div>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={() => setDark((d) => !d)}
//                   className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
//                 >
//                   <span className="h-4 w-4 rounded-full bg-slate-700" />
//                 </button>
//                 <div className="relative" ref={userMenuRef}>
//                   <button
//                     type="button"
//                     onClick={() => setUserMenuOpen((o) => !o)}
//                     className="flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1 pr-3 text-sm shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
//                   >
//                     <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-brand-500 to-emerald-400 text-[11px] font-semibold text-white">
//                       {getUserInitials()}
//                     </span>
//                     <span className="hidden font-medium text-slate-700 dark:text-slate-200 sm:inline">
//                       {getDisplayName()}
//                     </span>
//                   </button>
//                   {userMenuOpen && (
//                     <div className="absolute right-0 z-30 mt-2 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 text-sm shadow-lg ring-1 ring-black/5 dark:border-slate-700 dark:bg-slate-900">
//                       <button
//                         type="button"
//                         onClick={() => {
//                           setUserMenuOpen(false);
//                           navigate('/profile');
//                         }}
//                         className="flex w-full items-center px-3 py-2 text-left text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
//                       >
//                         Profile
//                       </button>
//                       <button
//                         type="button"
//                         onClick={() => {
//                           setUserMenuOpen(false);
//                           navigate('/settings');
//                         }}
//                         className="flex w-full items-center px-3 py-2 text-left text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
//                       >
//                         Settings
//                       </button>
//                       <div className="my-1 border-t border-slate-200 dark:border-slate-700" />
//                       <button
//                         type="button"
//                         onClick={handleLogout}
//                         className="flex w-full items-center px-3 py-2 text-left text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
//                       >
//                         Logout
//                       </button>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </header>

//           <main className="px-4 pb-10 pt-6 sm:px-6 lg:px-8">
//             {(breadcrumb || pageTitle || actions) && (
//               <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//                 <div>
//                   {breadcrumb && (
//                     <div className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">
//                       {breadcrumb}
//                     </div>
//                   )}
//                   {pageTitle && (
//                     <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
//                       {pageTitle}
//                     </h1>
//                   )}
//                 </div>
//                 {actions && <div className="flex gap-2">{actions}</div>}
//               </div>
//             )}
//             {children}
//           </main>
//         </div>
//       </div>
//     </div>
//   );
// }



// src/components/layout/AppLayout.tsx
import React, { useEffect, useRef, useState } from 'react';
import { Logo } from '../Logo';
import {
  ChartBarIcon,
  TableCellsIcon,
  UserGroupIcon,
  Cog6ToothIcon,
  ClipboardDocumentListIcon, // Add this import
} from '@heroicons/react/24/outline';
import { Link, NavLink, useNavigate } from 'react-router-dom';

type Role = 'admin' | 'manager' | 'rep';

const navItems = [
  { label: 'Dashboard', to: '/', icon: ChartBarIcon },
  { 
    label: 'Leads', 
    to: '/leads', 
    icon: TableCellsIcon,
    roles: ['rep'] // Only show for sales reps
  },
  // 🆕 Add this new item for managers/admins
  { 
    label: 'Leads', 
    to: '/all-leads', 
    icon: ClipboardDocumentListIcon,
    roles: ['manager', 'admin'] // Show for managers and admins
  },
  { 
    label: 'Sales Representatives', 
    to: '/sales-rep', 
    icon: UserGroupIcon,
    roles: ['manager'] // Only show for managers (not admins)
  },
  { 
    label: 'Users', 
    to: '/admin-panel', 
    icon: Cog6ToothIcon,
    roles: ['admin'] // Only show for admins
  },
];

export function AppLayout({
  children,
  breadcrumb,
  pageTitle,
  actions,
}: {
  children: React.ReactNode;
  breadcrumb?: React.ReactNode;
  pageTitle?: string;
  actions?: React.ReactNode;
}) {
  const [dark, setDark] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  // Get user info from localStorage
  const [userInfo, setUserInfo] = useState<{ email?: string; username?: string; role?: Role } | null>(null);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        setUserInfo(JSON.parse(userStr));
      } catch (e) {
        console.error('Failed to parse user info:', e);
      }
    }
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [dark]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUserMenuOpen(false);
    navigate('/login', { replace: true });
  };

  const getUserInitials = () => {
    if (userInfo?.username) {
      const parts = userInfo.username.trim().split(/\s+/);
      if (parts.length >= 2) {
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
      }
      return userInfo.username.substring(0, 2).toUpperCase();
    }
    if (userInfo?.email) {
      const parts = userInfo.email.split('@')[0].split('.');
      if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
      }
      return userInfo.email.substring(0, 2).toUpperCase();
    }
    return 'JD';
  };

  const getDisplayName = () => {
    if (userInfo?.username) {
      return userInfo.username;
    }
    if (userInfo?.email) {
      return userInfo.email.split('@')[0];
    }
    return 'Jane Doe';
  };

  // 🔧 Updated filter logic to support roles array
  const filteredNavItems = navItems.filter((item) => {
    // If item has roles specified, check if user's role matches
    if (item.roles) {
      return item.roles.includes(userInfo?.role || 'rep');
    }
    // Otherwise, show to all roles
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="flex">
        <aside className="fixed inset-y-0 z-30 hidden w-64 border-r border-slate-200 bg-white/80 px-4 py-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80 lg:flex lg:flex-col">
          <div className="flex items-center justify-between px-1">
            <Link to="/">
              <Logo />
            </Link>
          </div>
          <nav className="mt-8 space-y-1 text-sm font-medium">
            {filteredNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  [
                    'group flex items-center gap-3 rounded-lg px-3 py-2 transition',
                    isActive
                      ? 'bg-slate-900 text-slate-50 dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-50',
                  ].join(' ')
                }
              >
                <item.icon className="h-5 w-5 text-slate-400 group-hover:text-brand-500" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="mt-auto border-t border-slate-200 pt-4 text-xs text-slate-400 dark:border-slate-800">
            <p>Logged in as</p>
            <p className="font-medium text-slate-600 dark:text-slate-200">
              {userInfo?.email || 'Jane Doe'} ({userInfo?.role || 'rep'})
            </p>
          </div>
        </aside>

        <div className="flex min-h-screen w-full flex-col lg:pl-64">
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex h-14 items-center justify-between px-4 sm:px-6 lg:px-8">
              <div className="flex items-center gap-3 lg:hidden">
                <Link to="/">
                  <Logo compact />
                </Link>
              </div>
              <div className="flex flex-1 items-center justify-end gap-4">
                <div className="relative" ref={userMenuRef}>
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((o) => !o)}
                    className="flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1 pr-3 text-sm shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                  >
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-brand-500 to-emerald-400 text-[11px] font-semibold text-white">
                      {getUserInitials()}
                    </span>
                    <span className="hidden font-medium text-slate-700 dark:text-slate-200 sm:inline">
                      {getDisplayName()}
                    </span>
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 z-30 mt-2 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 text-sm shadow-lg ring-1 ring-black/5 dark:border-slate-700 dark:bg-slate-900">
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          navigate('/profile');
                        }}
                        className="flex w-full items-center px-3 py-2 text-left text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        Profile
                      </button>
                      <div className="my-1 border-t border-slate-200 dark:border-slate-700" />
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center px-3 py-2 text-left text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </header>

          <main className="px-4 pb-10 pt-6 sm:px-6 lg:px-8">
            {(breadcrumb || pageTitle || actions) && (
              <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  {breadcrumb && (
                    <div className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">
                      {breadcrumb}
                    </div>
                  )}
                  {pageTitle && (
                    <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                      {pageTitle}
                    </h1>
                  )}
                </div>
                {actions && <div className="flex gap-2">{actions}</div>}
              </div>
            )}
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

