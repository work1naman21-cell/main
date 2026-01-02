// old code of dashboard
// import React, { useEffect, useState } from 'react';
// import { AppLayout } from '../components/layout/AppLayout';
// import { Card } from '../components/ui/Card';
// import { StatusBadge } from '../components/ui/StatusBadge';
// import { Button } from '../components/ui/Button';
// import { jobsAPI } from '../services/api';
// import { useNavigate } from 'react-router-dom';

// interface JobStats {
//   total: number;
//   applied: number;
//   pending: number;
// }

// interface Job {
//   job_id: string;
//   job_title: string;
//   job_description: string;
//   job_url: string;
//   scraped_at: string;
//   status: string | null;
//   reason: string | null;
//   keywords: string[];
// }

// export function DashboardPage() {
//   const navigate = useNavigate();
//   const [stats, setStats] = useState<JobStats | null>(null);
//   const [recentJobs, setRecentJobs] = useState<Job[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     fetchDashboardData();
//   }, []);

//   const fetchDashboardData = async () => {
//     try {
//       setLoading(true);
//       setError(null);

//       // Fetch stats
//       const statsResponse = await jobsAPI.getStats();
//       setStats(statsResponse.data);

//       // Fetch recent jobs (first page, 3 items)
//       const jobsResponse = await jobsAPI.getMyJobs(1, 3);
//       setRecentJobs(jobsResponse.data.jobs);
//     } catch (err: any) {
//       console.error('Error fetching dashboard data:', err);
//       setError('Failed to load dashboard data');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Calculate percentage for Applied
//   const appliedPercentage = stats && stats.total > 0 
//     ? Math.round((stats.applied / stats.total) * 100) 
//     : 0;

//   // Calculate "Not Appropriate" - for now we'll estimate or add to backend later
//   const notAppropriate = stats ? stats.total - stats.applied - stats.pending : 0;

//   const kpis = [
//     { 
//       label: 'Total Leads', 
//       value: stats?.total.toLocaleString() || '0', 
//       delta: loading ? 'Loading...' : 'All tracked jobs' 
//     },
//     { 
//       label: 'Pending', 
//       value: stats?.pending.toLocaleString() || '0', 
//       delta: loading ? 'Loading...' : 'Awaiting action' 
//     },
//     { 
//       label: 'Applied', 
//       value: stats?.applied.toLocaleString() || '0', 
//       delta: loading ? 'Loading...' : `${appliedPercentage}% of total` 
//     },
//     { 
//       label: 'Not Appropriate', 
//       value: notAppropriate.toLocaleString(), 
//       delta: loading ? 'Loading...' : 'Flagged by team' 
//     }
//   ];

//   // Format time ago
//   const timeAgo = (dateString: string) => {
//     const date = new Date(dateString);
//     const now = new Date();
//     const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

//     if (seconds < 60) return `${seconds}s ago`;
//     if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
//     if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
//     return `${Math.floor(seconds / 86400)}d ago`;
//   };

//   // Get status for StatusBadge
//   const getStatusForBadge = (status: string | null) => {
//     if (status === 'applied') return 'APPLIED';
//     return 'NOT_APPLIED';
//   };

//   return (
//     <AppLayout
//       pageTitle="Dashboard"
//       breadcrumb="ELVIS / Overview"
//       actions={
//         <>
//           <Button variant="secondary" className="hidden sm:inline-flex">
//             Export
//           </Button>
//           <Button onClick={() => navigate('/leads')}>
//             View all leads
//           </Button>
//         </>
//       }
//     >
//       {/* Error state */}
//       {error && (
//         <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
//           {error}
//           <button 
//             onClick={fetchDashboardData}
//             className="ml-2 font-medium underline"
//           >
//             Retry
//           </button>
//         </div>
//       )}

//       {/* KPI Cards */}
//       <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//         {kpis.map((kpi) => (
//           <Card key={kpi.label}>
//             <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
//               {kpi.label}
//             </p>
//             <div className="mt-2 flex items-baseline justify-between">
//               <p className="text-2xl font-semibold text-slate-900 dark:text-slate-50">
//                 {loading ? (
//                   <span className="inline-block h-8 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
//                 ) : (
//                   kpi.value
//                 )}
//               </p>
//               <p className="text-xs text-emerald-600 dark:text-emerald-400">
//                 {kpi.delta}
//               </p>
//             </div>
//           </Card>
//         ))}
//       </div>

//       {/* Charts */}
//       <div className="mt-6 grid gap-4 lg:grid-cols-3">
//         <Card className="lg:col-span-2">
//           <div className="mb-4 flex items-center justify-between">
//             <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
//               Lead status distribution
//             </h2>
//             <select className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
//               <option>Last 7 days</option>
//               <option>Last 30 days</option>
//               <option>This quarter</option>
//             </select>
//           </div>
//           <div className="flex h-52 items-center justify-center rounded-lg border border-dashed border-slate-200 text-xs text-slate-400 dark:border-slate-800">
//             {loading ? (
//               <div>Loading chart data...</div>
//             ) : stats ? (
//               <div className="flex h-full w-full items-end justify-around gap-4 p-8">
//                 {/* Simple bar chart */}
//                 <div className="flex flex-col items-center gap-2">
//                   <div 
//                     className="w-16 rounded-t-lg bg-emerald-500"
//                     style={{ height: `${(stats.applied / stats.total) * 100}%` }}
//                   />
//                   <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
//                     Applied<br/>{stats.applied}
//                   </span>
//                 </div>
//                 <div className="flex flex-col items-center gap-2">
//                   <div 
//                     className="w-16 rounded-t-lg bg-blue-500"
//                     style={{ height: `${(stats.pending / stats.total) * 100}%` }}
//                   />
//                   <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
//                     Pending<br/>{stats.pending}
//                   </span>
//                 </div>
//                 <div className="flex flex-col items-center gap-2">
//                   <div 
//                     className="w-16 rounded-t-lg bg-red-500"
//                     style={{ height: `${(notAppropriate / stats.total) * 100}%` }}
//                   />
//                   <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
//                     Not Appropriate<br/>{notAppropriate}
//                   </span>
//                 </div>
//               </div>
//             ) : (
//               <div>No data available</div>
//             )}
//           </div>
//         </Card>

//         <Card>
//           <h2 className="mb-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
//             Daily leads
//           </h2>
//           <div className="flex items-end justify-between gap-1">
//             {Array.from({ length: 14 }).map((_, i) => (
//               <div
//                 key={i}
//                 className="flex-1 rounded-full bg-brand-500/20 dark:bg-brand-400/30"
//                 style={{ height: `${20 + (i % 7) * 8}px` }}
//               />
//             ))}
//           </div>
//           <p className="mt-3 text-xs text-slate-500">
//             {stats ? `Total: ${stats.total} jobs tracked` : 'Loading...'}
//           </p>
//         </Card>
//       </div>

//       {/* Recent Leads */}
//       <div className="mt-6">
//         <Card>
//           <div className="mb-3 flex items-center justify-between">
//             <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
//               Recent leads
//             </h2>
//             <Button 
//               variant="ghost" 
//               className="text-xs px-1.5"
//               onClick={() => navigate('/leads')}
//             >
//               View all
//             </Button>
//           </div>
          
//           {loading ? (
//             <div className="space-y-3">
//               {[1, 2, 3].map((i) => (
//                 <div key={i} className="animate-pulse">
//                   <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
//                   <div className="mt-2 h-3 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
//                 </div>
//               ))}
//             </div>
//           ) : recentJobs.length > 0 ? (
//             <ul className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
//               {recentJobs.map((job) => (
//                 <li
//                   key={job.job_id}
//                   className="flex items-center justify-between gap-4 py-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 rounded px-2 -mx-2"
//                   onClick={() => navigate(`/leads/${job.job_id}`)}
//                 >
//                   <div className="flex-1 min-w-0">
//                     <p className="font-medium text-slate-900 dark:text-slate-50 truncate">
//                       {job.job_title}
//                     </p>
//                     <p className="text-xs text-slate-500 truncate">
//                       Keywords: {job.keywords.join(', ')} · Posted {timeAgo(job.scraped_at)}
//                     </p>
//                   </div>
//                   <StatusBadge status={getStatusForBadge(job.status)} />
//                 </li>
//               ))}
//             </ul>
//           ) : (
//             <p className="text-center text-sm text-slate-500 py-8">
//               No jobs found. Check your keyword settings.
//             </p>
//           )}
//         </Card>
//       </div>
//     </AppLayout>
//   );
// }

// code of dashboard.tsx
// import React, { useEffect, useState } from 'react';
// import { AppLayout } from '../components/layout/AppLayout';
// import { Card } from '../components/ui/Card';
// import { StatusBadge } from '../components/ui/StatusBadge';
// import { Button } from '../components/ui/Button';
// import { jobsAPI, managerAPI, allLeadsAPI } from '../services/api'; // <- add managerAPI
// import { useNavigate } from 'react-router-dom';

// interface JobStats {
//   total: number;
//   applied: number;
//   pending: number;
// }

// interface TeamMemberStats {
//   rep_id: number;
//   rep_email: string;
//   rep_name: string;
//   total: number;
//   applied: number;
//   pending: number;
// }

// interface Job {
//   job_id: string;
//   job_title: string;
//   job_description: string;
//   job_url: string;
//   scraped_at: string;
//   status: string | null;
//   reason: string | null;
//   keywords: string[];
// }

// export function DashboardPage() {
//   const navigate = useNavigate();
//   const [stats, setStats] = useState<JobStats | null>(null);
//   const [recentJobs, setRecentJobs] = useState<Job[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   const user = JSON.parse(localStorage.getItem('user') || '{}');
//   const role: string | undefined = user?.role; // 'rep' | 'manager' | 'admin'

//   useEffect(() => {
//     fetchDashboardData();
//   }, []);

//   const fetchDashboardData = async () => {
//     try {
//       setLoading(true);
//       setError(null);

//       if (role === 'manager' || role === 'admin') {
//         // ---------- MANAGER DASHBOARD ----------
//         const [teamStatsRes, pendingRes] = await Promise.all([
//           managerAPI.getTeamStats(),    // /manager/team-stats
//           managerAPI.getPendingLeads(), // /manager/pending-leads
//         ]);

//         const teamStats: TeamMemberStats[] = teamStatsRes.data || [];
//         const pendingLeads = pendingRes.data || [];

//         const total = teamStats.reduce((sum, r) => sum + r.total, 0);
//         const applied = teamStats.reduce((sum, r) => sum + r.applied, 0);
//         const pending = teamStats.reduce((sum, r) => sum + r.pending, 0);

//         setStats({ total, applied, pending });

//         // map pending leads to Job-like shape (job_id, job_title, scraped_at, status, keywords)
//         const mappedRecent: Job[] = pendingLeads.slice(0, 3).map((lead: any) => ({
//           job_id: lead.job_id,
//           job_title: lead.job_title,
//           job_description: '',
//           job_url: '',
//           scraped_at: new Date().toISOString(), // or add created_at in backend later
//           status: lead.current_status === 'APPLIED' ? 'applied' : 'not_applied',
//           reason: null,
//           keywords: [], // could add later if you join keywords
//         }));

//         setRecentJobs(mappedRecent);
//       } else {
//         // ---------- REP DASHBOARD (existing) ----------
//         const statsResponse = await jobsAPI.getStats();
//         setStats(statsResponse.data);

//         const jobsResponse = await jobsAPI.getMyJobs(1, 3);
//         setRecentJobs(jobsResponse.data.jobs);
//       }
//     } catch (err: any) {
//       console.error('Error fetching dashboard data:', err);
//       setError('Failed to load dashboard data');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const appliedPercentage =
//     stats && stats.total > 0
//       ? Math.round((stats.applied / stats.total) * 100)
//       : 0;

//   const notAppropriate = stats ? stats.total - stats.applied - stats.pending : 0;

//   const kpis = [
//     {
//       label: 'Total Leads',
//       value: stats?.total.toLocaleString() || '0',
//       delta: loading ? 'Loading...' : 'All tracked jobs',
//     },
//     {
//       label: 'Pending',
//       value: stats?.pending.toLocaleString() || '0',
//       delta: loading ? 'Loading...' : 'Awaiting action',
//     },
//     {
//       label: 'Applied',
//       value: stats?.applied.toLocaleString() || '0',
//       delta: loading ? 'Loading...' : `${appliedPercentage}% of total`,
//     },
//     {
//       label: 'Not Appropriate',
//       value: notAppropriate.toLocaleString(),
//       delta: loading ? 'Loading...' : 'Flagged by team',
//     },
//   ];

//   const timeAgo = (dateString: string) => {
//     const date = new Date(dateString);
//     const now = new Date();
//     const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

//     if (seconds < 60) return `${seconds}s ago`;
//     if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
//     if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
//     return `${Math.floor(seconds / 86400)}d ago`;
//   };

//   const getStatusForBadge = (status: string | null) => {
//     if (status === 'applied') return 'APPLIED';
//     return 'NOT_APPLIED';
//   };

//   return (
//     <AppLayout
//       pageTitle="Dashboard"
//       breadcrumb="ELVIS / Overview"
//       actions={
//         <>
//           <Button variant="secondary" className="hidden sm:inline-flex">
//             Export
//           </Button>
//           <Button onClick={() => navigate('/leads')}>
//             View all leads
//           </Button>
//         </>
//       }
//     >
//       {/* rest of your JSX unchanged */}
//       {/* ... */}
//     </AppLayout>
//   );
// }


// New code of dashboard 
// import React, { useEffect, useState } from 'react';
// import { AppLayout } from '../components/layout/AppLayout';
// import { Card } from '../components/ui/Card';
// import { StatusBadge } from '../components/ui/StatusBadge';
// import { Button } from '../components/ui/Button';
// import { jobsAPI, managerAPI, allLeadsAPI } from '../services/api';
// import { useNavigate } from 'react-router-dom';

// interface JobStats {
//   total: number;
//   applied: number;
//   pending: number;
// }

// interface TeamMemberStats {
//   rep_id: number;
//   rep_email: string;
//   rep_name: string;
//   total: number;
//   applied: number;
//   pending: number;
// }

// interface Job {
//   job_id: string;
//   job_title: string;
//   job_description: string;
//   job_url: string;
//   scraped_at: string;
//   status: string | null;
//   reason: string | null;
//   keywords: string[];
// }

// export function DashboardPage() {
//   const navigate = useNavigate();
//   const [stats, setStats] = useState<JobStats | null>(null);
//   const [recentJobs, setRecentJobs] = useState<Job[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   const user = JSON.parse(localStorage.getItem('user') || '{}');
//   const role: string | undefined = user?.role;

//   useEffect(() => {
//     fetchDashboardData();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const fetchDashboardData = async () => {
//     try {
//       setLoading(true);
//       setError(null);

//       // Manager/admin: use team data
//       if (role === 'manager' || role === 'admin') {
//         const [teamStatsRes, pendingRes] = await Promise.all([
//           managerAPI.getTeamStats(),    // /manager/team-stats
//           managerAPI.getPendingLeads(), // /manager/pending-leads
//         ]);

//         const teamStats: TeamMemberStats[] = teamStatsRes.data || [];
//         const pendingLeads = pendingRes.data || [];

//         const total = teamStats.reduce((sum, r) => sum + r.total, 0);
//         const applied = teamStats.reduce((sum, r) => sum + r.applied, 0);
//         const pending = teamStats.reduce((sum, r) => sum + r.pending, 0);

//         setStats({ total, applied, pending });

//         // Map pending leads to Job-like items for "Recent leads"
//         const mappedRecent: Job[] = pendingLeads.slice(0, 3).map((lead: any) => ({
//           job_id: lead.job_id,
//           job_title: lead.job_title,
//           job_description: '',
//           job_url: '',
//           scraped_at: new Date().toISOString(), // placeholder; add real date later
//           status:
//             lead.current_status &&
//             lead.current_status.toLowerCase().includes('applied')
//               ? 'applied'
//               : 'not_applied',
//           reason: null,
//           keywords: [],
//         }));
//         setRecentJobs(mappedRecent);
//       } else {
//         // Rep: use personal jobs endpoints (original behaviour)
//         const statsResponse = await jobsAPI.getStats();
//         setStats(statsResponse.data);

//         const jobsResponse = await jobsAPI.getMyJobs(1, 3);
//         setRecentJobs(jobsResponse.data.jobs);
//       }
//     } catch (err: any) {
//       console.error('Error fetching dashboard data:', err);
//       setError('Failed to load dashboard data');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const appliedPercentage =
//     stats && stats.total > 0
//       ? Math.round((stats.applied / stats.total) * 100)
//       : 0;

//   const notAppropriate = stats ? stats.total - stats.applied - stats.pending : 0;

//   const kpis = [
//     {
//       label: 'Total Leads',
//       value: stats?.total.toLocaleString() || '0',
//       delta: loading ? 'Loading...' : 'All tracked jobs',
//     },
//     {
//       label: 'Pending',
//       value: stats?.pending.toLocaleString() || '0',
//       delta: loading ? 'Loading...' : 'Awaiting action',
//     },
//     {
//       label: 'Applied',
//       value: stats?.applied.toLocaleString() || '0',
//       delta: loading ? 'Loading...' : `${appliedPercentage}% of total`,
//     },
//     {
//       label: 'Not Appropriate',
//       value: notAppropriate.toLocaleString(),
//       delta: loading ? 'Loading...' : 'Flagged by team',
//     },
//   ];

//   const timeAgo = (dateString: string) => {
//     const date = new Date(dateString);
//     const now = new Date();
//     const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

//     if (seconds < 60) return `${seconds}s ago`;
//     if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
//     if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
//     return `${Math.floor(seconds / 86400)}d ago`;
//   };

//   const getStatusForBadge = (status: string | null) => {
//     if (status === 'applied') return 'APPLIED';
//     return 'NOT_APPLIED';
//   };

//   return (
//     <AppLayout
//       pageTitle="Dashboard"
//       breadcrumb="ELVIS / Overview"
//       actions={
//         <>
//           <Button variant="secondary" className="hidden sm:inline-flex">
//             Export
//           </Button>
//           <Button onClick={() => navigate('/leads')}>
//             View all leads
//           </Button>
//         </>
//       }
//     >
//       {error && (
//         <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
//           {error}
//           <button
//             onClick={fetchDashboardData}
//             className="ml-2 font-medium underline"
//           >
//             Retry
//           </button>
//         </div>
//       )}

//       {/* KPI Cards */}
//       <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//         {kpis.map((kpi) => (
//           <Card key={kpi.label}>
//             <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
//               {kpi.label}
//             </p>
//             <div className="mt-2 flex items-baseline justify-between">
//               <p className="text-2xl font-semibold text-slate-900 dark:text-slate-50">
//                 {loading ? (
//                   <span className="inline-block h-8 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
//                 ) : (
//                   kpi.value
//                 )}
//               </p>
//               <p className="text-xs text-emerald-600 dark:text-emerald-400">
//                 {kpi.delta}
//               </p>
//             </div>
//           </Card>
//         ))}
//       </div>

//       {/* Charts */}
//       <div className="mt-6 grid gap-4 lg:grid-cols-3">
//         <Card className="lg:col-span-2">
//           <div className="mb-4 flex items-center justify-between">
//             <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
//               Lead status distribution
//             </h2>
//             <select className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
//               <option>Last 7 days</option>
//               <option>Last 30 days</option>
//               <option>This quarter</option>
//             </select>
//           </div>
//           <div className="flex h-52 items-center justify-center rounded-lg border border-dashed border-slate-200 text-xs text-slate-400 dark:border-slate-800">
//             {loading ? (
//               <div>Loading chart data...</div>
//             ) : stats && stats.total > 0 ? (
//               <div className="flex h-full w-full items-end justify-around gap-4 p-8">
//                 <div className="flex flex-col items-center gap-2">
//                   <div
//                     className="w-16 rounded-t-lg bg-emerald-500"
//                     style={{ height: `${(stats.applied / stats.total) * 100}%` }}
//                   />
//                   <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
//                     Applied<br />{stats.applied}
//                   </span>
//                 </div>
//                 <div className="flex flex-col items-center gap-2">
//                   <div
//                     className="w-16 rounded-t-lg bg-blue-500"
//                     style={{ height: `${(stats.pending / stats.total) * 100}%` }}
//                   />
//                   <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
//                     Pending<br />{stats.pending}
//                   </span>
//                 </div>
//                 <div className="flex flex-col items-center gap-2">
//                   <div
//                     className="w-16 rounded-t-lg bg-red-500"
//                     style={{ height: `${(notAppropriate / stats.total) * 100}%` }}
//                   />
//                   <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
//                     Not Appropriate<br />{notAppropriate}
//                   </span>
//                 </div>
//               </div>
//             ) : (
//               <div>No data available</div>
//             )}
//           </div>
//         </Card>

//         <Card>
//           <h2 className="mb-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
//             Daily leads
//           </h2>
//           <div className="flex items-end justify-between gap-1">
//             {Array.from({ length: 14 }).map((_, i) => (
//               <div
//                 key={i}
//                 className="flex-1 rounded-full bg-brand-500/20 dark:bg-brand-400/30"
//                 style={{ height: `${20 + (i % 7) * 8}px` }}
//               />
//             ))}
//           </div>
//           <p className="mt-3 text-xs text-slate-500">
//             {stats ? `Total: ${stats.total} jobs tracked` : 'Loading...'}
//           </p>
//         </Card>
//       </div>

//       {/* Recent Leads */}
//       <div className="mt-6">
//         <Card>
//           <div className="mb-3 flex items-center justify-between">
//             <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
//               Recent leads
//             </h2>
//             <Button
//               variant="ghost"
//               className="text-xs px-1.5"
//               onClick={() => navigate('/leads')}
//             >
//               View all
//             </Button>
//           </div>

//           {loading ? (
//             <div className="space-y-3">
//               {[1, 2, 3].map((i) => (
//                 <div key={i} className="animate-pulse">
//                   <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
//                   <div className="mt-2 h-3 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
//                 </div>
//               ))}
//             </div>
//           ) : recentJobs.length > 0 ? (
//             <ul className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
//               {recentJobs.map((job) => (
//                 <li
//                   key={job.job_id}
//                   className="flex items-center justify-between gap-4 py-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 rounded px-2 -mx-2"
//                   onClick={() => navigate(`/leads/${job.job_id}`)}
//                 >
//                   <div className="flex-1 min-w-0">
//                     <p className="font-medium text-slate-900 dark:text-slate-50 truncate">
//                       {job.job_title}
//                     </p>
//                     <p className="text-xs text-slate-500 truncate">
//                       Keywords: {job.keywords.join(', ')} · Posted {timeAgo(job.scraped_at)}
//                     </p>
//                   </div>
//                   <StatusBadge status={getStatusForBadge(job.status)} />
//                 </li>
//               ))}
//             </ul>
//           ) : (
//             <p className="text-center text-sm text-slate-500 py-8">
//               No jobs found. Check your keyword settings.
//             </p>
//           )}
//         </Card>
//       </div>
//     </AppLayout>
//   );
// }

import React, { useEffect, useState } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Button } from '../components/ui/Button';
import { jobsAPI, managerAPI, allLeadsAPI, adminAPI } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { useNavigate } from 'react-router-dom';

interface JobStats {
  total: number;
  applied: number;
  pending: number;
  not_appropriate?: number; // Optional for backward compatibility
}

interface TeamMemberStats {
  rep_id: number;
  rep_email: string;
  rep_name: string;
  total: number;
  applied: number;
  pending: number;
}

interface Job {
  job_id: string;
  job_title: string;
  job_description: string;
  job_url: string;
  scraped_at: string;
  status: string | null;
  reason: string | null;
  keywords: string[];
}

// ✅ Helper function to calculate daily leads from jobs
const calculateDailyLeads = (jobs: any[]): Array<{ date: string; count: number }> => {
  // Get last 14 days
  const days = 14;
  const today = new Date();
  const dailyMap = new Map<string, number>();

  // Initialize all days with 0
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0]; // YYYY-MM-DD
    dailyMap.set(dateStr, 0);
  }

  // Count jobs by date
  jobs.forEach((job: any) => {
    if (job.scraped_at) {
      const jobDate = new Date(job.scraped_at).toISOString().split('T')[0];
      if (dailyMap.has(jobDate)) {
        dailyMap.set(jobDate, (dailyMap.get(jobDate) || 0) + 1);
      }
    }
  });

  // Convert to array format for chart
  return Array.from(dailyMap.entries()).map(([date, count]) => ({
    date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    count,
  }));
};

export function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<JobStats | null>(null);
  const [recentJobs, setRecentJobs] = useState<Job[]>([]);
  const [dailyLeads, setDailyLeads] = useState<Array<{ date: string; count: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Manager filter for admin
  const [managerFilter, setManagerFilter] = useState<number | null>(null);
  const [managers, setManagers] = useState<Array<{ user_id: number; username: string; email: string }>>([]);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const role: string | undefined = user?.role;

  // Load managers for admin filter
  useEffect(() => {
    if (role === 'admin') {
      loadManagers();
    }
  }, [role]);

  useEffect(() => {
    fetchDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [managerFilter]); // Reload when manager filter changes

  const loadManagers = async () => {
    try {
      const managersRes = await adminAPI.getManagers();
      setManagers(managersRes.data);
    } catch (err: any) {
      console.error('Error loading managers:', err);
    }
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      if (role === 'manager' || role === 'admin') {
        // Build stats params with manager filter for admin
        const statsParams: any = {};
        if (role === 'admin' && managerFilter) {
          statsParams.manager_id = managerFilter;
        }

        // Manager/admin: use aggregated stats endpoint with priority-based aggregation
        // Fetch recent leads and more jobs for daily chart
        // Use Promise.allSettled to handle individual failures gracefully
        const results = await Promise.allSettled([
          role === 'admin' 
            ? allLeadsAPI.getStats(statsParams) // Admin uses /all-leads/stats with optional manager filter
            : managerAPI.getStats(), // Manager uses /manager/stats
          role === 'admin' 
            ? allLeadsAPI.getAllLeads({ 
                page: 1, 
                page_size: 3,
                ...(managerFilter && { manager_id: managerFilter })
              }) // Admin uses /all-leads with optional manager filter
            : managerAPI.getPendingLeads(), // Manager uses /manager/pending-leads (their team only)
        ]);

        // Check if critical requests failed
        if (results[0].status === 'rejected') {
          const error = results[0].reason;
          console.error('Failed to fetch stats:', error);
          throw new Error(`Failed to fetch stats: ${error?.response?.data?.detail || error?.message || 'Unknown error'}`);
        }
        if (results[1].status === 'rejected') {
          const error = results[1].reason;
          console.error('Failed to fetch recent leads:', error);
          throw new Error(`Failed to fetch recent leads: ${error?.response?.data?.detail || error?.message || 'Unknown error'}`);
        }

        const statsRes = results[0].status === 'fulfilled' ? results[0].value : null;
        const pendingRes = results[1].status === 'fulfilled' ? results[1].value : null;

        // TypeScript guard: we already checked for rejected status above, so these should not be null
        if (!statsRes || !pendingRes) {
          throw new Error('Unexpected error: Failed to fetch dashboard data');
        }

        // Fetch daily leads separately (don't block on this if it fails)
        let dailyLeadsRes;
        try {
          const dailyParams: any = { page: 1, page_size: 200 };
          if (role === 'admin' && managerFilter) {
            dailyParams.manager_id = managerFilter;
          }
          dailyLeadsRes = await allLeadsAPI.getAllLeads(dailyParams);
        } catch (dailyError) {
          console.warn('Failed to fetch daily leads data (non-critical):', dailyError);
          dailyLeadsRes = { data: { leads: [] } }; // Fallback to empty array
        }

        // Stats from /all-leads/stats or /manager/stats already include priority-based aggregation
        const statsData = statsRes.data || {};
        setStats({
          total: statsData.total || 0,
          applied: statsData.applied || 0,
          pending: statsData.pending || 0,
          not_appropriate: statsData.not_appropriate || 0, // ✅ Use API value instead of calculating
        });

        // ✅ FIXED: Handle different response formats for admin vs manager
        let pendingLeads: any[] = [];
        if (role === 'admin') {
          // Admin: /all-leads returns { leads: [...], total: ... }
          pendingLeads = pendingRes.data?.leads || [];
        } else {
          // Manager: /manager/pending-leads returns [...]
          pendingLeads = pendingRes.data || [];
        }

        const mappedRecent: Job[] = pendingLeads.slice(0, 3).map((lead: any) => {
          // ✅ FIXED: Handle different status formats from different endpoints
          let normalizedStatus = 'not_applied';
          if (role === 'admin') {
            // /all-leads returns status as "applied", "not_applied", "not appropriate" (with underscores/spaces)
            normalizedStatus = lead.status 
              ? lead.status.toLowerCase().replace(/\s+/g, '_')
              : 'not_applied';
          } else {
            // /manager/pending-leads returns current_status as "APPLIED", "NOT APPLIED", "NOT APPROPRIATE" (uppercase with spaces)
            // Now uses priority-based aggregation to match job detail page
            normalizedStatus = lead.current_status 
              ? lead.current_status.toLowerCase().replace(/\s+/g, '_')
              : 'not_applied';
          }
          
          // ✅ FIXED: Map all three status types correctly (applied, not_appropriate, not_applied)
          let status = 'not_applied';
          if (normalizedStatus === 'applied') {
            status = 'applied';
          } else if (normalizedStatus === 'not_appropriate' || normalizedStatus === 'notappropriate') {
            status = 'not_appropriate';
          } else {
            status = 'not_applied';
          }
          
          return {
            job_id: String(lead.job_id), // ✅ Ensure job_id is always a string
            job_title: lead.job_title,
            job_description: lead.description_preview || '',
            job_url: lead.job_url || '', // ✅ FIXED: Use actual job_url from backend
            scraped_at: lead.scraped_at || new Date().toISOString(), // ✅ FIXED: Use actual scraped_at
            status: status,
            reason: null,
            keywords: [],
          };
        });
        setRecentJobs(mappedRecent);

        // ✅ Calculate daily leads from fetched jobs
        const allJobsForDaily = dailyLeadsRes?.data?.leads || [];
        
        // Group jobs by date (last 14 days)
        const dailyCounts = calculateDailyLeads(allJobsForDaily);
        setDailyLeads(dailyCounts);
      } else {
        // Rep: personal data
        const [statsResponse, jobsResponse] = await Promise.all([
          jobsAPI.getStats(),
          jobsAPI.getMyJobs(1, 3),
        ]);

        setStats(statsResponse.data);
        setRecentJobs(jobsResponse.data.jobs);

        // Fetch more jobs for daily calculation (don't block on this if it fails)
        try {
          const allJobsResponse = await jobsAPI.getMyJobs(1, 200);
          const dailyCounts = calculateDailyLeads(allJobsResponse.data.jobs || []);
          setDailyLeads(dailyCounts);
        } catch (dailyError) {
          console.warn('Failed to fetch daily leads data for rep:', dailyError);
          setDailyLeads([]); // Fallback to empty array
        }
      }
    } catch (err: any) {
      console.error('Error fetching dashboard data:', err);
      const errorDetail = err?.response?.data?.detail || err?.message || 'Unknown error';
      setError(`Failed to load dashboard data: ${errorDetail}`);
    } finally {
      setLoading(false);
    }
  };

  const appliedPercentage =
    stats && stats.total > 0
      ? Math.round((stats.applied / stats.total) * 100)
      : 0;

  // ✅ Use not_appropriate from API if available, otherwise calculate
  const notAppropriate = stats?.not_appropriate !== undefined 
    ? stats.not_appropriate 
    : (stats ? stats.total - stats.applied - stats.pending : 0);

  // ✅ Prepare data for pie chart
  // ✅ Prepare data for horizontal bar chart
  const barChartData = stats && stats.total > 0 ? [
    { status: 'Not Applied', count: stats.pending, color: '#3B82F6' }, // blue-500
    { status: 'Applied', count: stats.applied, color: '#22C55E' }, // green-500
    { status: 'Not Appropriate', count: notAppropriate, color: '#EF4444' }, // red-500
  ].filter(item => item.count > 0) : [];

  const kpis = [
    {
      label: 'Total Leads',
      value: stats?.total.toLocaleString() || '0',
      delta: loading ? 'Loading...' : 'All tracked jobs',
    },
    {
      label: 'Not Applied',
      value: stats?.pending.toLocaleString() || '0',
      delta: loading ? 'Loading...' : 'Awaiting action',
    },
    {
      label: 'Applied',
      value: stats?.applied.toLocaleString() || '0',
      delta: loading ? 'Loading...' : `${appliedPercentage}% of total`,
    },
    {
      label: 'Not Appropriate',
      value: notAppropriate.toLocaleString(),
      delta: loading ? 'Loading...' : 'Flagged by team',
    },
  ];

  const timeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  const getStatusForBadge = (status: string | null) => {
    if (!status) return 'NOT_APPLIED';
    const normalized = status.toLowerCase().replace(/\s+/g, '_');
    if (normalized === 'applied') return 'APPLIED';
    if (normalized === 'not_appropriate') return 'NOT_APPROPRIATE';
    return 'NOT_APPLIED';
  };

  return (
    <AppLayout
      pageTitle="Dashboard"
      breadcrumb="ELVIS / Overview"
      actions={
        <>
          {role === 'admin' && (
            <select
              value={managerFilter || ''}
              onChange={(e) => {
                const value = e.target.value;
                setManagerFilter(value ? Number(value) : null);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">All Managers</option>
              {managers.map((m) => (
                <option key={m.user_id} value={m.user_id}>
                  {m.username}
                </option>
              ))}
            </select>
          )}
          {(role === 'manager' || role === 'admin') && (
            <Button
              variant="secondary"
              className="hidden sm:inline-flex"
              onClick={() => navigate('/keywords-manager')}
            >
              Manage keywords
            </Button>
          )}
        </>
      }
    >

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
          {error}
          <button
            onClick={fetchDashboardData}
            className="ml-2 font-medium underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label}>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {kpi.label}
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <p className="text-2xl font-semibold text-slate-900 dark:text-slate-50">
                {loading ? (
                  <span className="inline-block h-8 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                ) : (
                  kpi.value
                )}
              </p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400">
                {kpi.delta}
              </p>
            </div>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                Lead Status Overview
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Last 7 days</p>
            </div>
            <select className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>This quarter</option>
            </select>
          </div>
          <div className="h-52 w-full">
            {loading ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                Loading chart data...
              </div>
            ) : barChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={barChartData}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis 
                    type="number" 
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={{ stroke: '#E2E8F0' }}
                    tickLine={{ stroke: '#E2E8F0' }}
                  />
                  <YAxis 
                    type="category" 
                    dataKey="status"
                    tick={{ fontSize: 11, fill: '#475569' }}
                    axisLine={{ stroke: '#E2E8F0' }}
                    tickLine={{ stroke: '#E2E8F0' }}
                    width={100}
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(0, 0, 0, 0.05)' }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-white dark:bg-slate-800 p-2 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700">
                            <p className="text-xs font-semibold text-slate-900 dark:text-slate-50">
                              {data.status}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              Count: <span className="font-semibold">{data.count}</span>
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar 
                    dataKey="count" 
                    radius={[0, 8, 8, 0]}
                    label={{ 
                      position: 'right', 
                      formatter: (value: number) => value,
                      style: { fontSize: '11px', fill: '#475569', fontWeight: 500 }
                    }}
                  >
                    {barChartData.map((entry: { status: string; count: number; color: string }, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                No data available
              </div>
            )}
          </div>
        </Card>

        <Card>
          <h2 className="mb-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
            Daily leads
          </h2>
          <div className="h-52 w-full">
            {loading ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                Loading chart data...
              </div>
            ) : dailyLeads.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyLeads}>
                  <XAxis 
                    dataKey="date" 
                    angle={-45}
                    textAnchor="end"
                    height={60}
                    tick={{ fontSize: 10 }}
                  />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                No data available
              </div>
            )}
          </div>
          <p className="mt-3 text-xs text-slate-500">
            {stats ? `Total: ${stats.total} jobs tracked` : 'Loading...'}
          </p>
        </Card>
      </div>

      {/* Recent Leads */}
      <div className="mt-6">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Recent leads
            </h2>
            <Button
              variant="ghost"
              className="text-xs px-1.5"
              onClick={() => {
                // ✅ FIXED: Navigate to appropriate page based on role
                if (role === 'admin' || role === 'manager') {
                  navigate('/all-leads'); // Managers and admins go to "All Leads" page
                } else {
                  navigate('/leads'); // Reps go to their personal "Leads" page
                }
              }}
            >
              View all
            </Button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="mt-2 h-3 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              ))}
            </div>
          ) : recentJobs.length > 0 ? (
            <ul className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
              {recentJobs.map((job) => (
                <li
                  key={job.job_id}
                  className="flex items-center justify-between gap-4 py-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 rounded px-2 -mx-2"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    // ✅ All users (reps, managers, admins) navigate to detail page
                    if (job.job_id) {
                      navigate(`/leads/${String(job.job_id)}`);
                    }
                  }}
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 dark:text-slate-50 truncate">
                      {job.job_title}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      Keywords: {job.keywords.join(', ')} · Posted {timeAgo(job.scraped_at)}
                    </p>
                  </div>
                  <StatusBadge status={getStatusForBadge(job.status)} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center text-sm text-slate-500 py-8">
              No jobs found. Check your keyword settings.
            </p>
          )}
        </Card>
      </div>
    </AppLayout>
  );
}
