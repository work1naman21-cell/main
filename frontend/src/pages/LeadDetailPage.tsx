// // src/pages/LeadDetailPage.tsx
// import React, { useEffect, useState } from 'react';
// import { AppLayout } from '../components/layout/AppLayout';
// import { Card } from '../components/ui/Card';
// import { Button } from '../components/ui/Button';
// import { StatusBadge } from '../components/ui/StatusBadge';
// import { useParams, useNavigate } from 'react-router-dom';
// import { jobsAPI } from '../services/api';
// import { Skeleton } from '../components/ui/Skeleton';
// import { Job } from '../types/job';
// import {
//   JOB_STATUS,
//   STATUS_SELECT_OPTIONS,
//   toLeadStatus,
//   getStatusLabel,
// } from '../components/constants/jobStatus';

// export function LeadDetailPage() {
//   const { id } = useParams<{ id: string }>();
//   const navigate = useNavigate();

//   const [job, setJob] = useState<Job | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [updating, setUpdating] = useState(false);

//   // Modal for "not appropriate" reason
//   const [showReasonModal, setShowReasonModal] = useState(false);
//   const [reasonInput, setReasonInput] = useState('');
//   const [pendingStatus, setPendingStatus] = useState<string | null>(null);

//   // Fetch job details
//   useEffect(() => {
//     if (!id) return;
//     fetchJobDetails();
//   }, [id]);

//   const fetchJobDetails = async () => {
//     try {
//       setLoading(true);
//       setError(null);
//       const response = await jobsAPI.getJobById(id!);
//       setJob(response.data);
//     } catch (err: any) {
//       console.error('Error fetching job details:', err);
//       const errorMessage = err.response?.data?.detail || 'Failed to load job details';
//       setError(errorMessage);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Handle status change with reason modal
//   const handleStatusChange = async (newStatus: string) => {
//     if (!job || updating) return;

//     // If "not appropriate", show modal to get reason
//     if (newStatus === JOB_STATUS.NOT_APPROPRIATE) {
//       setPendingStatus(newStatus);
//       setReasonInput(job.reason || '');
//       setShowReasonModal(true);
//       return;
//     }

//     // For other statuses, update directly
//     await updateJobStatus(newStatus, null);
//   };

//   // Update job status with reason
//   const updateJobStatus = async (newStatus: string, reason: string | null) => {
//     if (!job) return;

//     try {
//       setUpdating(true);

//       await jobsAPI.updateStatus(job.job_id, newStatus, reason);

//       // Update local state
//       setJob({
//         ...job,
//         status: newStatus as any,
//         reason: reason,
//       });

//       // Close modal
//       setShowReasonModal(false);
//       setReasonInput('');
//       setPendingStatus(null);
//     } catch (err: any) {
//       console.error('Error updating status:', err);
//       // Display error message
//       const errorMessage =
//         err.response?.data?.detail
//           ? typeof err.response.data.detail === 'string'
//             ? err.response.data.detail
//             : JSON.stringify(err.response.data.detail)
//           : 'Failed to update status';
//       alert(errorMessage);
//     } finally {
//       setUpdating(false);
//     }
//   };

//   // Handle reason modal submit
//   const handleReasonSubmit = () => {
//     if (!reasonInput.trim()) {
//       alert('Please provide a reason for marking this as "Not Appropriate"');
//       return;
//     }

//     if (pendingStatus) {
//       updateJobStatus(pendingStatus, reasonInput.trim());
//     }
//   };

//   // Format date
//   const formatDate = (dateString: string) => {
//     const date = new Date(dateString);
//     return date.toLocaleDateString('en-US', {
//       year: 'numeric',
//       month: 'short',
//       day: 'numeric',
//       hour: '2-digit',
//       minute: '2-digit',
//     });
//   };

//   // Time ago helper
//   const timeAgo = (dateString: string) => {
//     const date = new Date(dateString);
//     const now = new Date();
//     const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

//     if (seconds < 60) return `${seconds}s ago`;
//     if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
//     if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
//     if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
//     return formatDate(dateString);
//   };

//   if (loading) {
//     return (
//       <AppLayout
//         pageTitle="Loading..."
//         breadcrumb={`ELVIS / Leads / #${id ?? 'Loading'}`}
//       >
//         <div className="space-y-4">
//           <Skeleton className="h-48 w-full" />
//           <Skeleton className="h-64 w-full" />
//         </div>
//       </AppLayout>
//     );
//   }

//   if (error || !job) {
//     return (
//       <AppLayout
//         pageTitle="Error"
//         breadcrumb={`ELVIS / Leads / #${id ?? 'Error'}`}
//       >
//         <Card>
//           <div className="py-12 text-center">
//             <p className="text-sm font-medium text-red-600 dark:text-red-400">
//               {error || 'Job not found'}
//             </p>
//             <Button
//               variant="secondary"
//               className="mt-4"
//               onClick={() => navigate('/leads')}
//             >
//               Back to Leads
//             </Button>
//           </div>
//         </Card>
//       </AppLayout>
//     );
//   }

//   return (
//     <AppLayout
//       pageTitle={job.job_title}
//       breadcrumb={`ELVIS / Leads / #${job.job_id}`}
//       actions={
//         <>
//           <Button
//             variant="secondary"
//             onClick={() => window.open(job.job_url, '_blank')}
//           >
//             View on Upwork
//           </Button>
//         </>
//       }
//     >
//       {/* Reason Modal */}
//       {showReasonModal && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
//           <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl dark:bg-slate-800">
//             <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-50">
//               Why is this not appropriate?
//             </h3>
//             <textarea
//               value={reasonInput}
//               onChange={(e) => setReasonInput(e.target.value)}
//               placeholder="e.g., Budget too low, Wrong tech stack, Not our expertise..."
//               rows={4}
//               className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
//               autoFocus
//             />
//             <div className="mt-4 flex justify-end gap-2">
//               <Button
//                 variant="ghost"
//                 onClick={() => {
//                   setShowReasonModal(false);
//                   setReasonInput('');
//                   setPendingStatus(null);
//                 }}
//                 disabled={updating}
//               >
//                 Cancel
//               </Button>
//               <Button
//                 onClick={handleReasonSubmit}
//                 disabled={updating || !reasonInput.trim()}
//               >
//                 {updating ? 'Saving...' : 'Save'}
//               </Button>
//             </div>
//           </div>
//         </div>
//       )}

//       <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
//         {/* Left Column */}
//         <div className="space-y-4">
//           {/* Job Info Card */}
//           <Card>
//             <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
//               <div className="space-y-1">
//                 <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
//                   Job Details
//                 </p>
//                 <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
//                   Posted {timeAgo(job.scraped_at)}
//                 </p>
//               </div>
//               <div className="flex flex-col items-end gap-2 text-right">
//                 <StatusBadge status={toLeadStatus(job.status)} />
//                 <select
//                   value={job.status || JOB_STATUS.NOT_APPLIED}
//                   onChange={(e) => handleStatusChange(e.target.value)}
//                   disabled={updating}
//                   className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 shadow-sm disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
//                 >
//                   {STATUS_SELECT_OPTIONS.map((option) => (
//                     <option key={option.value} value={option.value}>
//                       {option.label}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </div>

//             {/* Keywords */}
//             {job.keywords && job.keywords.length > 0 && (
//               <div className="mb-4">
//                 <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-300">
//                   Matched Keywords
//                 </p>
//                 <div className="flex flex-wrap gap-1.5">
//                   {job.keywords.map((keyword, idx) => (
//                     <span
//                       key={idx}
//                       className="inline-flex items-center rounded-full bg-brand-100 px-2.5 py-1 text-xs font-medium text-brand-700 dark:bg-brand-900 dark:text-brand-200"
//                     >
//                       {keyword}
//                     </span>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* Reason (if status is not appropriate) */}
//             {job.status === JOB_STATUS.NOT_APPROPRIATE && job.reason && (
//               <div className="mt-3 rounded-lg bg-amber-50 px-3 py-2 dark:bg-amber-900/20">
//                 <p className="text-xs font-medium text-amber-800 dark:text-amber-200">
//                   Reason: {job.reason}
//                 </p>
//               </div>
//             )}
//           </Card>

//           {/* Job Description Card */}
//           <Card>
//             <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
//               Job description
//             </h2>
//             <div className="prose prose-sm max-w-none whitespace-pre-wrap text-slate-700 dark:prose-invert dark:text-slate-200">
//               {job.job_description}
//             </div>
//           </Card>
//         </div>

//         {/* Right Column */}
//         <div className="space-y-4">
//           {/* Quick Actions Card */}
//           <Card>
//             <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
//               Quick Actions
//             </h2>
//             <div className="space-y-2">
//               <Button
//                 variant="secondary"
//                 className="w-full justify-center text-xs"
//                 onClick={() => window.open(job.job_url, '_blank')}
//               >
//                 Open in Upwork
//               </Button>
//               <Button
//                 variant="ghost"
//                 className="w-full justify-center text-xs"
//                 onClick={() => {
//                   navigator.clipboard.writeText(job.job_url);
//                   alert('Job URL copied to clipboard!');
//                 }}
//               >
//                 Copy Job URL
//               </Button>
//             </div>
//           </Card>

//           {/* Job Metadata Card */}
//           <Card>
//             <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
//               Metadata
//             </h2>
//             <dl className="space-y-3 text-xs">
//               <div>
//                 <dt className="font-medium text-slate-600 dark:text-slate-300">
//                   Job ID
//                 </dt>
//                 <dd className="mt-1 font-mono text-sm text-slate-900 dark:text-slate-50">
//                   {job.job_id}
//                 </dd>
//               </div>
//               <div>
//                 <dt className="font-medium text-slate-600 dark:text-slate-300">
//                   Scraped At
//                 </dt>
//                 <dd className="mt-1 text-sm text-slate-900 dark:text-slate-50">
//                   {formatDate(job.scraped_at)}
//                 </dd>
//               </div>
//               <div>
//                 <dt className="font-medium text-slate-600 dark:text-slate-300">
//                   Current Status
//                 </dt>
//                 <dd className="mt-1 text-sm text-slate-900 dark:text-slate-50">
//                   {getStatusLabel(job.status)}
//                 </dd>
//               </div>
//             </dl>
//           </Card>
//         </div>
//       </div>
//     </AppLayout>
//   );
// }

import React, { useEffect, useState } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useParams, useNavigate } from 'react-router-dom';
import { jobsAPI } from '../services/api';
import { Skeleton } from '../components/ui/Skeleton';
import { Job } from '../types/job';
import {
  JOB_STATUS,
  STATUS_SELECT_OPTIONS,
  toLeadStatus,
  getStatusLabel,
} from '../components/constants/jobStatus';

export function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Get user role to determine if status changes are allowed
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const role: string | undefined = user?.role;
  const isViewOnly = role === 'manager' || role === 'admin'; // Managers/admins can only view, not edit

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  // Modal for "not appropriate" reason
  const [showReasonModal, setShowReasonModal] = useState(false);
  const [reasonInput, setReasonInput] = useState('');
  const [pendingStatus, setPendingStatus] = useState<string | null>(null);

  // Fetch job details
  useEffect(() => {
    if (!id) return;
    fetchJobDetails();
  }, [id]);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await jobsAPI.getJobById(id!);
      setJob(response.data);
    } catch (err: any) {
      console.error('Error fetching job details:', err);
      const errorMessage = err.response?.data?.detail || 'Failed to load job details';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Handle status change with reason modal
  const handleStatusChange = async (newStatus: string) => {
    if (!job || updating) return;

    // ✅ Managers/admins cannot change status (view-only)
    if (isViewOnly) {
      return;
    }

    // If "not appropriate", show modal to get reason
    if (newStatus === JOB_STATUS.NOT_APPROPRIATE) {
      setPendingStatus(newStatus);
      // ✅ FIXED: Only pre-populate reason if job is already "not appropriate"
      // Otherwise start with empty string
      setReasonInput(
        job.status === JOB_STATUS.NOT_APPROPRIATE && job.reason 
          ? job.reason 
          : ''
      );
      setShowReasonModal(true);
      return;
    }

    // For other statuses, update directly
    await updateJobStatus(newStatus, null);
  };

  // Update job status with reason
  const updateJobStatus = async (newStatus: string, reason: string | null) => {
    if (!job) return;

    try {
      setUpdating(true);

      const response = await jobsAPI.updateStatus(job.job_id, newStatus, reason);

      // ✅ COMMENTED OUT: Pending approval handling - kept for future scope
      // // Handle pending_approval response
      // if (response.data.status === 'pending_approval') {
      //   // Update local state to pending_approval
      //   setJob({
      //     ...job,
      //     status: 'pending_approval' as any,
      //     reason: reason,
      //   });
      //
      //   // Close modal

      // ✅ NOW: "not appropriate" updates instantly, no pending_approval
      // Normal status update (all statuses work instantly now)
      setJob({
        ...job,
        status: newStatus as any,
        reason: reason,
      });

      // Close modal
      setShowReasonModal(false);
      setReasonInput('');
      setPendingStatus(null);

      // Refresh to get latest data
      await fetchJobDetails();
    } catch (err: any) {
      console.error('Error updating status:', err);
      const errorMessage =
        err.response?.data?.detail
          ? typeof err.response.data.detail === 'string'
            ? err.response.data.detail
            : JSON.stringify(err.response.data.detail)
          : 'Failed to update status';
      alert(errorMessage);
    } finally {
      setUpdating(false);
    }
  };

  // Handle reason modal submit
  const handleReasonSubmit = () => {
    if (!reasonInput.trim()) {
      alert('Please provide a reason for marking this as "Not Appropriate"');
      return;
    }

    if (pendingStatus) {
      updateJobStatus(pendingStatus, reasonInput.trim());
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Time ago helper
  const timeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return formatDate(dateString);
  };

  // ✅ COMMENTED OUT: Pending approval check - kept for future scope
  // const isPendingApproval = job?.status === 'pending_approval';
  const isPendingApproval = false; // Always false now since pending_approval is disabled

  if (loading) {
    return (
      <AppLayout
        pageTitle="Loading..."
        breadcrumb={`ELVIS / Leads / #${id ?? 'Loading'}`}
      >
        <div className="space-y-4">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </AppLayout>
    );
  }

  if (error || !job) {
    return (
      <AppLayout
        pageTitle="Error"
        breadcrumb={`ELVIS / Leads / #${id ?? 'Error'}`}
      >
        <Card>
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-red-600 dark:text-red-400">
              {error || 'Job not found'}
            </p>
            <Button
              variant="secondary"
              className="mt-4"
              onClick={() => navigate('/leads')}
            >
              Back to Leads
            </Button>
          </div>
        </Card>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      pageTitle={job.job_title}
      breadcrumb={`ELVIS / Leads / #${job.job_id}`}
      actions={
        <>
          <Button
            variant="secondary"
            onClick={() => window.open(job.job_url, '_blank')}
          >
            View on Upwork
          </Button>
        </>
      }
    >
      {/* Reason Modal */}
      {showReasonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl dark:bg-slate-800">
            <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-50">
              Why is this not appropriate?
            </h3>
            <textarea
              value={reasonInput}
              onChange={(e) => setReasonInput(e.target.value)}
              placeholder="e.g., Budget too low, Wrong tech stack, Not our expertise..."
              rows={4}
              className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              autoFocus
            />
            <div className="mt-4 flex justify-end gap-2">
              <Button
                variant="ghost"
                onClick={() => {
                  setShowReasonModal(false);
                  setReasonInput('');
                  setPendingStatus(null);
                }}
                disabled={updating}
              >
                Cancel
              </Button>
              <Button
                onClick={handleReasonSubmit}
                disabled={updating || !reasonInput.trim()}
              >
                {updating ? 'Submitting...' : 'Submit'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Pending Approval Banner */}
      {isPendingApproval && (
        <div className="mb-4 rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 dark:border-yellow-900/50 dark:bg-yellow-900/20">
          <div className="flex items-start gap-3">
            <svg
              className="mt-0.5 h-5 w-5 flex-shrink-0 animate-spin text-yellow-600 dark:text-yellow-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div className="flex-1">
              <p className="text-sm font-medium text-yellow-800 dark:text-yellow-400">
                ⏳ Approval Request Pending
              </p>
              <p className="mt-1 text-sm text-yellow-700 dark:text-yellow-500">
                Your request to mark this job as "Not Appropriate" is awaiting manager
                approval. You cannot change the status until your manager reviews it.
              </p>
              {job.reason && (
                <p className="mt-2 text-xs text-yellow-600 dark:text-yellow-400">
                  <strong>Your reason:</strong> {job.reason}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {/* Left Column */}
        <div className="space-y-4">
          {/* Job Info Card */}
          <Card>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Job Details
                </p>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                  Posted {timeAgo(job.scraped_at)}
                </p>
              </div>
              
              <div className="flex flex-col items-end gap-2 text-right">
                {/* ✅ Use StatusBadge for all statuses */}
                <StatusBadge status={toLeadStatus(job.status)} />

                {/* Status Dropdown - Disabled if pending approval or view-only (manager/admin) */}
                <select
                  value={
                    isPendingApproval 
                      ? JOB_STATUS.NOT_APPLIED 
                      : job.status || JOB_STATUS.NOT_APPLIED
                  }
                  onChange={(e) => handleStatusChange(e.target.value)}
                  disabled={updating || isPendingApproval || isViewOnly}
                  className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 shadow-sm disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  {STATUS_SELECT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>

                {/* Helper text when disabled */}
                {isPendingApproval && (
                  <p className="text-xs text-slate-500">
                    Status locked during approval
                  </p>
                )}
                {isViewOnly && (
                  <p className="text-xs text-slate-500">
                    View only - Status changes are restricted to sales reps
                  </p>
                )}
              </div>
            </div>

            {/* Keywords */}
            {job.keywords && job.keywords.length > 0 && (
              <div className="mb-4">
                <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                  Matched Keywords
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {job.keywords.map((keyword, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center rounded-full bg-brand-100 px-2.5 py-1 text-xs font-medium text-brand-700 dark:bg-brand-900 dark:text-brand-200"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Reason (if status is not appropriate or pending approval) */}
            {(job.status === JOB_STATUS.NOT_APPROPRIATE || isPendingApproval) && job.reason && (
              <div className="mt-3 rounded-lg bg-amber-50 px-3 py-2 dark:bg-amber-900/20">
                <p className="text-xs font-medium text-amber-800 dark:text-amber-200">
                  <strong>Reason:</strong> {job.reason}
                </p>
              </div>
            )}
          </Card>

          {/* Job Description Card */}
          <Card>
            <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
              Job description
            </h2>
            <div className="prose prose-sm max-w-none whitespace-pre-wrap text-slate-700 dark:prose-invert dark:text-slate-200">
              {job.job_description}
            </div>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {/* Quick Actions Card */}
          <Card>
            <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
              Quick Actions
            </h2>
            <div className="space-y-2">
              <Button
                variant="secondary"
                className="w-full justify-center text-xs"
                onClick={() => window.open(job.job_url, '_blank')}
              >
                Open in Upwork
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-center text-xs"
                onClick={() => {
                  navigator.clipboard.writeText(job.job_url);
                  alert('Job URL copied to clipboard!');
                }}
              >
                Copy Job URL
              </Button>
            </div>
          </Card>

          {/* Job Metadata Card */}
          <Card>
            <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
              Metadata
            </h2>
            <dl className="space-y-3 text-xs">
              <div>
                <dt className="font-medium text-slate-600 dark:text-slate-300">
                  Job ID
                </dt>
                <dd className="mt-1 font-mono text-sm text-slate-900 dark:text-slate-50">
                  {job.job_id}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-600 dark:text-slate-300">
                  Scraped At
                </dt>
                <dd className="mt-1 text-sm text-slate-900 dark:text-slate-50">
                  {formatDate(job.scraped_at)}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-600 dark:text-slate-300">
                  Current Status
                </dt>
                <dd className="mt-1 text-sm text-slate-900 dark:text-slate-50">
                  {getStatusLabel(job.status)}
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}

