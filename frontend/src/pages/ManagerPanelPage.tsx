// // // src/pages/ManagerPanelPage.tsx
// // import React, { useEffect, useState } from 'react';
// // import { AppLayout } from '../components/layout/AppLayout';
// // import { Card } from '../components/ui/Card';
// // import { Button } from '../components/ui/Button';
// // import { DataTable } from '../components/ui/DataTable';
// // import { StatusBadge,type LeadStatus } from '../components/ui/StatusBadge';
// // import { managerAPI } from '../services/api';
// // // src/pages/ManagerPanelPage.tsx

// // type TeamMemberStats = {
// //   rep_id: number;
// //   rep_email: string;
// //   rep_name: string;
// //   total: number;
// //   applied: number;
// //   pending: number;
// // };

// // type LeadStatusType = 'NOT_APPLIED' | 'APPLIED' | 'NOT_APPROPRIATE'; // extend as needed

// // type PendingLead = {
// //   job_id: number;
// //   job_title: string;
// //   current_status: LeadStatus;   // ← was string
// //   assignee_name: string | null;
// //   assignee_email: string | null;
// // };

// // export function ManagerPanelPage() {
// //   const [teamStats, setTeamStats] = useState<TeamMemberStats[]>([]);
// //   const [pendingLeads, setPendingLeads] = useState<PendingLead[]>([]);
// //   const [loading, setLoading] = useState(true);
// //   const [error, setError] = useState<string | null>(null);

// //   useEffect(() => {
// //     const loadData = async () => {
// //       try {
// //         setLoading(true);
// //         setError(null);
        
// //         const [statsRes, leadsRes] = await Promise.all([
// //           managerAPI.getTeamStats(),
// //           managerAPI.getPendingLeads()
// //         ]);
        
// //         setTeamStats(statsRes.data as TeamMemberStats[]);
// //         setPendingLeads(leadsRes.data as PendingLead[]);
// //       } catch (err: any) {
// //         console.error('Error loading manager data', err);
// //         setError(
// //           err.response?.data?.detail || 'Failed to load dashboard data'
// //         );
// //       } finally {
// //         setLoading(false);
// //       }
// //     };
// //     loadData();
// //   }, []);

// //   return (
// //     <AppLayout
// //       pageTitle="Manager Panel"
// //       breadcrumb="ELVIS / Manager Panel"
// //       actions={<Button>Export performance</Button>}
// //     >
// //       <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)]">
// //         {/* Pending assignments - NOW REAL DATA */}
// //         <Card>
// //           <div className="mb-3 flex items-center justify-between">
// //             <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
// //               Pending assignments
// //             </h2>
// //             <select className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
// //               <option>All reps</option>
// //               <option>Unassigned</option>
// //               <option>Assigned to you</option>
// //             </select>
// //           </div>
          
// //           {loading ? (
// //             <p className="px-5 py-8 text-center text-sm text-slate-500">
// //               Loading pending assignments…
// //             </p>
// //           ) : pendingLeads.length === 0 ? (
// //             <p className="px-5 py-8 text-center text-sm text-slate-500">
// //               No pending assignments for your team.
// //             </p>
// //           ) : (
// //             <DataTable headers={['Job Title', 'Current Status', 'Assignee', 'Actions']}>
// //               {pendingLeads.map((lead) => (
// //                 <tr key={lead.job_id} className="hover:bg-slate-50/80 dark:hover:bg-slate-900/60">
// //                   <td className="max-w-xs truncate px-5 py-2.5 text-sm font-medium">
// //                     {lead.job_title}
// //                   </td>
// //                   <td className="px-4 py-2.5">
// //                     <StatusBadge status={lead.current_status} />

// //                   </td>
// //                   <td className="px-4 py-2.5 text-xs text-slate-500">
// //                     {lead.assignee_name || 'Unassigned'}
// //                   </td>
// //                   <td className="px-5 py-2.5 text-right">
// //                     <Button variant="secondary" className="text-xs">
// //                       Assign…
// //                     </Button>
// //                   </td>
// //                 </tr>
// //               ))}
// //             </DataTable>
// //           )}
// //         </Card>

// //         <div className="space-y-4">
// //           {/* Team performance */}
// //           <Card>
// //             <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
// //               Team performance
// //             </h2>

// //             {error && (
// //               <p className="text-xs text-rose-500">{error}</p>
// //             )}

// //             {loading ? (
// //               <p className="text-xs text-slate-500">Loading…</p>
// //             ) : teamStats.length === 0 ? (
// //               <p className="text-xs text-slate-500">
// //                 No representatives found under your team yet.
// //               </p>
// //             ) : (
// //               <ul className="space-y-2 text-sm">
// //                 {teamStats.map((rep) => {
// //                   const applied = rep.applied;
// //                   const total = rep.total || 0;
// //                   const winRate = total > 0 ? Math.round((applied / total) * 100) : 0;
// //                   return (
// //                     <li key={rep.rep_id} className="flex items-center justify-between">
// //                       <div>
// //                         <p className="font-medium">{rep.rep_name || rep.rep_email}</p>
// //                         <p className="text-xs text-slate-500">
// //                           {applied} applied · {rep.pending} pending
// //                         </p>
// //                       </div>
// //                       <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
// //                         {winRate}% win-rate
// //                       </span>
// //                     </li>
// //                   );
// //                 })}
// //               </ul>
// //             )}
// //           </Card>

// //           {/* Approvals placeholder */}
// //           <Card>
// //             <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
// //               Approvals
// //             </h2>
// //             <ul className="space-y-3 text-xs">
// //               <li className="flex items-start justify-between gap-3">
// //                 <div>
// //                   <p className="font-medium text-slate-900 dark:text-slate-50">
// //                     Mark lead as Not Appropriate
// //                   </p>
// //                   <p className="mt-0.5 text-slate-500">
// //                     Requested by John Smith for "Legacy system maintenance".
// //                   </p>
// //                 </div>
// //                 <div className="flex gap-1">
// //                   <Button variant="ghost" className="px-2 text-[11px]">
// //                     Reject
// //                   </Button>
// //                   <Button className="px-2 text-[11px]">Approve</Button>
// //                 </div>
// //               </li>
// //             </ul>
// //           </Card>
// //         </div>
// //       </div>
// //     </AppLayout>
// //   );
// // }


// // src/pages/ManagerPanelPage.tsx
// import React, { useEffect, useState } from 'react';
// import { AppLayout } from '../components/layout/AppLayout';
// import { Card } from '../components/ui/Card';
// import { Button } from '../components/ui/Button';
// import { DataTable } from '../components/ui/DataTable';
// import { StatusBadge, type LeadStatus } from '../components/ui/StatusBadge';
// import { managerAPI } from '../services/api';

// type TeamMemberStats = {
//   rep_id: number;
//   rep_email: string;
//   rep_name: string;
//   total: number;
//   applied: number;
//   pending: number;
// };

// type PendingLead = {
//   job_id: number;
//   job_title: string;
//   current_status: LeadStatus;
//   assignee_name: string | null;
//   assignee_email: string | null;
// };

// export function ManagerPanelPage() {
//   const [teamStats, setTeamStats] = useState<TeamMemberStats[]>([]);
//   const [pendingLeads, setPendingLeads] = useState<PendingLead[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     const loadData = async () => {
//       try {
//         setLoading(true);
//         setError(null);

//         const [statsRes, leadsRes] = await Promise.all([
//           managerAPI.getTeamStats(),
//           managerAPI.getPendingLeads(),
//         ]);

//         console.log('team-stats', statsRes.data);
//         console.log('pending-leads', leadsRes.data);

//         setTeamStats((statsRes.data || []) as TeamMemberStats[]);
//         setPendingLeads((leadsRes.data || []) as PendingLead[]);
//       } catch (err: any) {
//         console.error('Error loading manager data', err);
//         setError(
//           err?.response?.data?.detail || 'Failed to load manager dashboard data'
//         );
//       } finally {
//         setLoading(false);
//       }
//     };

//     loadData();
//   }, []);

//   // If there was a hard error, show it instead of a blank screen
//   if (error) {
//     return (
//       <AppLayout
//         pageTitle="Manager Panel"
//         breadcrumb="ELVIS / Manager Panel"
//         actions={<Button>Export performance</Button>}
//       >
//         <div className="p-6 text-sm text-rose-500">{error}</div>
//       </AppLayout>
//     );
//   }

//   return (
//     <AppLayout
//       pageTitle="Manager Panel"
//       breadcrumb="ELVIS / Manager Panel"
//       actions={<Button>Export performance</Button>}
//     >
//       <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)]">
//         {/* Pending assignments */}
//         <Card>
//           <div className="mb-3 flex items-center justify-between">
//             <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
//               Pending assignments
//             </h2>
//             <select className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
//               <option>All reps</option>
//               <option>Unassigned</option>
//               <option>Assigned to you</option>
//             </select>
//           </div>

//           {loading ? (
//             <p className="px-5 py-8 text-center text-sm text-slate-500">
//               Loading pending assignments…
//             </p>
//           ) : pendingLeads.length === 0 ? (
//             <p className="px-5 py-8 text-center text-sm text-slate-500">
//               No pending assignments for your team.
//             </p>
//           ) : (
//             <DataTable
//               headers={['Job Title', 'Current Status', 'Assignee', 'Actions']}
//             >
//               {pendingLeads.map((lead) => (
//                 <tr
//                   key={lead.job_id}
//                   className="hover:bg-slate-50/80 dark:hover:bg-slate-900/60"
//                 >
//                   <td className="max-w-xs truncate px-5 py-2.5 text-sm font-medium">
//                     {lead.job_title}
//                   </td>
//                   <td className="px-4 py-2.5">
//                     {/* Defensive cast in case backend sends a slightly different string */}
//                     <StatusBadge status={lead.current_status as LeadStatus} />
//                   </td>
//                   <td className="px-4 py-2.5 text-xs text-slate-500">
//                     {lead.assignee_name || 'Unassigned'}
//                   </td>
//                   <td className="px-5 py-2.5 text-right">
//                     <Button variant="secondary" className="text-xs">
//                       Assign…
//                     </Button>
//                   </td>
//                 </tr>
//               ))}
//             </DataTable>
//           )}
//         </Card>

//         <div className="space-y-4">
//           {/* Team performance */}
//           <Card>
//             <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
//               Team performance
//             </h2>

//             {loading ? (
//               <p className="text-xs text-slate-500">Loading…</p>
//             ) : teamStats.length === 0 ? (
//               <p className="text-xs text-slate-500">
//                 No representatives found under your team yet.
//               </p>
//             ) : (
//               <ul className="space-y-2 text-sm">
//                 {teamStats.map((rep) => {
//                   const applied = rep.applied;
//                   const total = rep.total || 0;
//                   const winRate =
//                     total > 0 ? Math.round((applied / total) * 100) : 0;
//                   return (
//                     <li
//                       key={rep.rep_id}
//                       className="flex items-center justify-between"
//                     >
//                       <div>
//                         <p className="font-medium">
//                           {rep.rep_name || rep.rep_email}
//                         </p>
//                         <p className="text-xs text-slate-500">
//                           {applied} applied · {rep.pending} pending
//                         </p>
//                       </div>
//                       <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
//                         {winRate}% win-rate
//                       </span>
//                     </li>
//                   );
//                 })}
//               </ul>
//             )}
//           </Card>

//           {/* Approvals placeholder */}
//           <Card>
//             <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
//               Approvals
//             </h2>
//             <ul className="space-y-3 text-xs">
//               <li className="flex items-start justify-between gap-3">
//                 <div>
//                   <p className="font-medium text-slate-900 dark:text-slate-50">
//                     Mark lead as Not Appropriate
//                   </p>
//                   <p className="mt-0.5 text-slate-500">
//                     Requested by John Smith for &quot;Legacy system
//                     maintenance&quot;.
//                   </p>
//                 </div>
//                 <div className="flex gap-1">
//                   <Button variant="ghost" className="px-2 text-[11px]">
//                     Reject
//                   </Button>
//                   <Button className="px-2 text-[11px]">Approve</Button>
//                 </div>
//               </li>
//             </ul>
//           </Card>
//         </div>
//       </div>
//     </AppLayout>
//   );
// }


// src/pages/ManagerPanelPage.tsx
// src/pages/ManagerPanelPage.tsx
import React, { useEffect, useState } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { DataTable } from '../components/ui/DataTable';
import { StatusBadge, type LeadStatus } from '../components/ui/StatusBadge';
import { managerAPI } from '../services/api';

type TeamMemberStats = {
  rep_id: number;
  rep_email: string;
  rep_name: string;
  total: number;
  applied: number;
  pending: number;
};

type PendingLead = {
  job_id: string;
  job_title: string;
  current_status: LeadStatus;
  assignee_name: string | null;
  assignee_email: string | null;
};

export function ManagerPanelPage() {
  const [teamStats, setTeamStats] = useState<TeamMemberStats[]>([]);
  const [pendingLeads, setPendingLeads] = useState<PendingLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [assignTarget, setAssignTarget] = useState<{
    jobId: string | null;
    repId: number | null;
  }>({ jobId: null, repId: null });

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [statsRes, leadsRes] = await Promise.all([
        managerAPI.getTeamStats(),
        managerAPI.getPendingLeads(),
      ]);

      setTeamStats((statsRes.data || []) as TeamMemberStats[]);
      setPendingLeads((leadsRes.data || []) as PendingLead[]);
    } catch (err: any) {
      console.error('Error loading manager data', err);
      setError(
        err?.response?.data?.detail || 'Failed to load manager dashboard data'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAssign = async () => {
    try {
      const { jobId, repId } = assignTarget;
      if (!jobId || !repId) {
        alert('Select a representative first.');
        return;
      }
      await managerAPI.assignLead(jobId, repId);
      setAssignTarget({ jobId: null, repId: null });
      await loadData();
    } catch (e) {
      console.error('Assign lead error', e);
      setError('Failed to assign lead');
    }
  };

  if (error) {
    return (
      <AppLayout
        pageTitle="Manager Panel"
        breadcrumb="ELVIS / Manager Panel"
        actions={<Button>Export performance</Button>}
      >
        <div className="p-6 text-sm text-rose-500">{error}</div>
      </AppLayout>
    );
  }

// export function ManagerPanelPage() {
//   const [teamStats, setTeamStats] = useState<TeamMemberStats[]>([]);
//   const [pendingLeads, setPendingLeads] = useState<PendingLead[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [selectedReps, setSelectedReps] = useState<Record<number, number>>({});
//   const [filterUnassigned, setFilterUnassigned] = useState(true); // NEW: filter state

//   const loadData = async () => {
//     try {
//       setLoading(true);
//       setError(null);

//       const [statsRes, leadsRes] = await Promise.all([
//         managerAPI.getTeamStats(),
//         managerAPI.getPendingLeads(filterUnassigned), // Pass filter parameter
//       ]);

//       setTeamStats((statsRes.data || []) as TeamMemberStats[]);
//       setPendingLeads((leadsRes.data || []) as PendingLead[]);
//     } catch (err: any) {
//       console.error('Error loading manager data', err);
//       setError(
//         err?.response?.data?.detail || 'Failed to load manager dashboard data'
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadData();
//   }, [filterUnassigned]); // Reload when filter changes

//   const handleAssign = async (jobId: number) => {
//     const repId = selectedReps[jobId];
//     if (!repId) {
//       alert('Please select a representative first.');
//       return;
//     }

//     try {
//       await managerAPI.assignLead(jobId, repId);
//       // Clear selection for this job
//       setSelectedReps((prev) => {
//         const updated = { ...prev };
//         delete updated[jobId];
//         return updated;
//       });
//       await loadData();
//     } catch (e: any) {
//       console.error('Assign lead error', e);
//       alert(e?.response?.data?.detail || 'Failed to assign lead');
//     }
//   };

//   const handleUnassign = async (jobId: number) => {
//     if (!confirm('Are you sure you want to unassign this lead?')) {
//       return;
//     }

//     try {
//       await managerAPI.unassignLead(jobId);
//       await loadData();
//     } catch (e: any) {
//       console.error('Unassign lead error', e);
//       alert(e?.response?.data?.detail || 'Failed to unassign lead');
//     }
//   };

//   if (error) {
//     return (
//       <AppLayout
//         pageTitle="Manager Panel"
//         breadcrumb="ELVIS / Manager Panel"
//         actions={<Button>Export performance</Button>}
//       >
//         <div className="p-6 text-sm text-rose-500">{error}</div>
//       </AppLayout>
//     );
//   }

//   // ... rest of your JSX return statement stays the same as I provided earlier



  return (
    <AppLayout
      pageTitle="Manager Panel"
      breadcrumb="ELVIS / Manager Panel"
      actions={<Button>Export performance</Button>}
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)]">
        {/* Pending assignments */}
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Pending assignments
            </h2>
            <select className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <option>All reps</option>
              <option>Unassigned</option>
              <option>Assigned to you</option>
            </select>
          </div>

          {loading ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500">
              Loading pending assignments…
            </p>
          ) : pendingLeads.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500">
              No pending assignments for your team.
            </p>
          ) : (
            <DataTable
              headers={['Job Title', 'Current Status', 'Assignee', 'Actions']}
            >
              {pendingLeads.map((lead) => (
                <tr
                  key={lead.job_id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-900/60"
                >
                  <td className="max-w-xs truncate px-5 py-2.5 text-sm font-medium">
                    {lead.job_title}
                  </td>
                  <td className="px-4 py-2.5">
                    <StatusBadge status={lead.current_status as LeadStatus} />
                  </td>
                  <td className="px-4 py-2.5 text-xs text-slate-500">
                    {lead.assignee_name || 'Unassigned'}
                  </td>
                  <td className="px-5 py-2.5 text-right space-x-2">
                    <select
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      value={
                        assignTarget.jobId === lead.job_id &&
                        assignTarget.repId !== null
                          ? assignTarget.repId
                          : ''
                      }
                      onChange={(e) =>
                        setAssignTarget({
                          jobId: lead.job_id,
                          repId: Number(e.target.value) || null,
                        })
                      }
                    >
                      <option value="">Select rep</option>
                      {teamStats.map((rep) => (
                        <option key={rep.rep_id} value={rep.rep_id}>
                          {rep.rep_name || rep.rep_email}
                        </option>
                      ))}
                    </select>
                    <Button
                      variant="secondary"
                      className="text-xs"
                      onClick={handleAssign}
                    >
                      Assign
                    </Button>
                  </td>
                </tr>
              ))}
            </DataTable>
          )}
        </Card>

        <div className="space-y-4">
          {/* Team performance */}
          <Card>
            <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
              Team performance
            </h2>

            {loading ? (
              <p className="text-xs text-slate-500">Loading…</p>
            ) : teamStats.length === 0 ? (
              <p className="text-xs text-slate-500">
                No representatives found under your team yet.
              </p>
            ) : (
              <ul className="space-y-2 text-sm">
                {teamStats.map((rep) => {
                  const applied = rep.applied;
                  const total = rep.total || 0;
                  const winRate =
                    total > 0 ? Math.round((applied / total) * 100) : 0;
                  return (
                    <li
                      key={rep.rep_id}
                      className="flex items-center justify-between"
                    >
                      <div>
                        <p className="font-medium">
                          {rep.rep_name || rep.rep_email}
                        </p>
                        <p className="text-xs text-slate-500">
                          {applied} applied · {rep.pending} pending
                        </p>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                        {winRate}% win-rate
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          {/* Approvals placeholder */}
          <Card>
            <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
              Approvals
            </h2>
            <ul className="space-y-3 text-xs">
              <li className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-slate-900 dark:text-slate-50">
                    Mark lead as Not Appropriate
                  </p>
                  <p className="mt-0.5 text-slate-500">
                    Requested by John Smith for &quot;Legacy system
                    maintenance&quot;.
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" className="px-2 text-[11px]">
                    Reject
                  </Button>
                  <Button className="px-2 text-[11px]">Approve</Button>
                </div>
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}

// code final starts here 
// import React, { useEffect, useState } from 'react';
// import { AppLayout } from '../components/layout/AppLayout';
// import { Card } from '../components/ui/Card';
// import { Button } from '../components/ui/Button';
// import { DataTable } from '../components/ui/DataTable';
// import { StatusBadge, type LeadStatus } from '../components/ui/StatusBadge';
// import { managerAPI } from '../services/api';

// type TeamMemberStats = {
//   rep_id: number;
//   rep_email: string;
//   rep_name: string;
//   total: number;
//   applied: number;
//   pending: number;
// };

// type AssignedRep = {
//   rep_id: number;
//   rep_name: string;
// };

// type PendingLead = {
//   job_id: number;
//   job_title: string;
//   job_url: string | null;
//   scraped_at: string | null;
//   current_status: string;
//   assigned_rep: AssignedRep | null;
// };

// export function ManagerPanelPage() {
//   const [teamStats, setTeamStats] = useState<TeamMemberStats[]>([]);
//   const [pendingLeads, setPendingLeads] = useState<PendingLead[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [selectedReps, setSelectedReps] = useState<Record<number, number>>({});

//   const loadData = async () => {
//     try {
//       setLoading(true);
//       setError(null);

//       const [statsRes, leadsRes] = await Promise.all([
//         managerAPI.getTeamStats(),
//         managerAPI.getPendingLeads(),
//       ]);

//       setTeamStats((statsRes.data || []) as TeamMemberStats[]);
//       setPendingLeads((leadsRes.data || []) as PendingLead[]);
//     } catch (err: any) {
//       console.error('Error loading manager data', err);
//       setError(
//         err?.response?.data?.detail || 'Failed to load manager dashboard data'
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadData();
//   }, []);

//   const handleAssign = async (jobId: number) => {
//     const repId = selectedReps[jobId];
//     if (!repId) {
//       alert('Please select a representative first.');
//       return;
//     }

//     try {
//       await managerAPI.assignLead(jobId, repId);
//       // Clear selection for this job
//       setSelectedReps((prev) => {
//         const updated = { ...prev };
//         delete updated[jobId];
//         return updated;
//       });
//       await loadData();
//     } catch (e: any) {
//       console.error('Assign lead error', e);
//       alert(e?.response?.data?.detail || 'Failed to assign lead');
//     }
//   };

//   const handleUnassign = async (jobId: number) => {
//     if (!confirm('Are you sure you want to unassign this lead?')) {
//       return;
//     }

//     try {
//       await managerAPI.unassignLead(jobId);
//       await loadData();
//     } catch (e: any) {
//       console.error('Unassign lead error', e);
//       alert(e?.response?.data?.detail || 'Failed to unassign lead');
//     }
//   };

//   if (error) {
//     return (
//       <AppLayout
//         pageTitle="Manager Panel"
//         breadcrumb="ELVIS / Manager Panel"
//         actions={<Button>Export performance</Button>}
//       >
//         <div className="p-6 text-sm text-rose-500">{error}</div>
//       </AppLayout>
//     );
//   }

//   return (
//     <AppLayout
//       pageTitle="Manager Panel"
//       breadcrumb="ELVIS / Manager Panel"
//       actions={<Button>Export performance</Button>}
//     >
//       <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)]">
//         {/* Pending assignments */}
//         <Card>
//           <div className="mb-3 flex items-center justify-between">
//             <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
//               Pending assignments
//             </h2>
//             <select className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
//               <option>All reps</option>
//               <option>Unassigned</option>
//               <option>Assigned</option>
//             </select>
//           </div>

//           {loading ? (
//             <p className="px-5 py-8 text-center text-sm text-slate-500">
//               Loading pending assignments…
//             </p>
//           ) : pendingLeads.length === 0 ? (
//             <p className="px-5 py-8 text-center text-sm text-slate-500">
//               No leads found for your team.
//             </p>
//           ) : (
//             <DataTable
//               headers={['Job Title', 'Current Status', 'Assignee', 'Actions']}
//             >
//               {pendingLeads.map((lead) => (
//                 <tr
//                   key={lead.job_id}
//                   className="hover:bg-slate-50/80 dark:hover:bg-slate-900/60"
//                 >
//                   <td className="max-w-xs truncate px-5 py-2.5 text-sm font-medium">
//                     {lead.job_url ? (
//                       <a
//                         href={lead.job_url}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         className="text-blue-600 hover:underline dark:text-blue-400"
//                       >
//                         {lead.job_title}
//                       </a>
//                     ) : (
//                       lead.job_title
//                     )}
//                   </td>
//                   <td className="px-4 py-2.5">
//                     <span
//                       className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
//                         lead.current_status === 'APPLIED'
//                           ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
//                           : lead.current_status === 'NOT APPLIED'
//                           ? 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300'
//                           : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
//                       }`}
//                     >
//                       {lead.current_status}
//                     </span>
//                   </td>
//                   <td className="px-4 py-2.5">
//                     {lead.assigned_rep ? (
//                       <div className="flex items-center justify-between gap-2">
//                         <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
//                           {lead.assigned_rep.rep_name}
//                         </span>
//                         <button
//                           onClick={() => handleUnassign(lead.job_id)}
//                           className="text-xs text-rose-600 hover:text-rose-700 hover:underline dark:text-rose-400"
//                         >
//                           Unassign
//                         </button>
//                       </div>
//                     ) : (
//                       <span className="text-xs text-slate-400 dark:text-slate-500">
//                         Not assigned
//                       </span>
//                     )}
//                   </td>
//                   <td className="px-5 py-2.5">
//                     <div className="flex items-center justify-end gap-2">
//                       <select
//                         className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
//                         value={selectedReps[lead.job_id] || ''}
//                         onChange={(e) =>
//                           setSelectedReps({
//                             ...selectedReps,
//                             [lead.job_id]: Number(e.target.value),
//                           })
//                         }
//                       >
//                         <option value="">Select rep</option>
//                         {teamStats.map((rep) => (
//                           <option key={rep.rep_id} value={rep.rep_id}>
//                             {rep.rep_name || rep.rep_email}
//                           </option>
//                         ))}
//                       </select>
//                       <Button
//                         variant="secondary"
//                         className="text-xs"
//                         onClick={() => handleAssign(lead.job_id)}
//                         disabled={!selectedReps[lead.job_id]}
//                       >
//                         Assign
//                       </Button>
//                     </div>
//                   </td>
//                 </tr>
//               ))}
//             </DataTable>
//           )}
//         </Card>

//         <div className="space-y-4">
//           {/* Team performance */}
//           <Card>
//             <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
//               Team performance
//             </h2>

//             {loading ? (
//               <p className="text-xs text-slate-500">Loading…</p>
//             ) : teamStats.length === 0 ? (
//               <p className="text-xs text-slate-500">
//                 No representatives found under your team yet.
//               </p>
//             ) : (
//               <ul className="space-y-2 text-sm">
//                 {teamStats.map((rep) => {
//                   const applied = rep.applied;
//                   const total = rep.total || 0;
//                   const winRate =
//                     total > 0 ? Math.round((applied / total) * 100) : 0;
//                   return (
//                     <li
//                       key={rep.rep_id}
//                       className="flex items-center justify-between"
//                     >
//                       <div>
//                         <p className="font-medium">
//                           {rep.rep_name || rep.rep_email}
//                         </p>
//                         <p className="text-xs text-slate-500">
//                           {applied} applied · {rep.pending} pending
//                         </p>
//                       </div>
//                       <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
//                         {winRate}% win-rate
//                       </span>
//                     </li>
//                   );
//                 })}
//               </ul>
//             )}
//           </Card>

//           {/* Approvals placeholder */}
//           <Card>
//             <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
//               Approvals
//             </h2>
//             <ul className="space-y-3 text-xs">
//               <li className="flex items-start justify-between gap-3">
//                 <div>
//                   <p className="font-medium text-slate-900 dark:text-slate-50">
//                     Mark lead as Not Appropriate
//                   </p>
//                   <p className="mt-0.5 text-slate-500">
//                     Requested by John Smith for &quot;Legacy system
//                     maintenance&quot;.
//                   </p>
//                 </div>
//                 <div className="flex gap-1">
//                   <Button variant="ghost" className="px-2 text-[11px]">
//                     Reject
//                   </Button>
//                   <Button className="px-2 text-[11px]">Approve</Button>
//                 </div>
//               </li>
//             </ul>
//           </Card>
//         </div>
//       </div>
//     </AppLayout>
//   );
// }
