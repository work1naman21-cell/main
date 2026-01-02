// src/pages/SalesRepPage.tsx

import React, { useEffect, useState } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { approvalsAPI, managerAPI } from '../services/api'; // ✅ Add managerAPI

type ApprovalRequest = {
  request_id: number;
  job_id: string;
  user_id: number;
  manager_id: number;
  reason: string;
  status: string;
  manager_feedback: string | null;
  requested_at: string;
  resolved_at: string | null;
  job_title: string;
  job_url: string | null;
  requester_name: string;
  requester_email: string;
};

// ✅ Add Rep type
type Rep = {
  user_id: number;
  username: string;
  email: string;
  applied: number;
  pending: number;
  win_rate: number;
};

export function SalesRepPage() {
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<number | null>(null);

  // ✅ Add team performance state
  const [reps, setReps] = useState<Rep[]>([]);
  const [loadingReps, setLoadingReps] = useState(false);

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Feedback modal
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<ApprovalRequest | null>(null);
  const [feedback, setFeedback] = useState('');

  const loadApprovals = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await approvalsAPI.getPending({
        page,
        page_size: pageSize,
      });

      setApprovals(response.data.requests || []);
      setTotal(response.data.total || 0);
      setTotalPages(response.data.total_pages || 1);
    } catch (err: any) {
      console.error('Error loading approvals', err);
      setError(err?.response?.data?.detail || 'Failed to load approval requests');
    } finally {
      setLoading(false);
    }
  };

  // ✅ Load team performance
  const loadTeamPerformance = async () => {
    try {
      setLoadingReps(true);
      const response = await managerAPI.getTeamPerformance();
      setReps(response.data.reps || []);
    } catch (err: any) {
      console.error('Error loading team performance', err);
    } finally {
      setLoadingReps(false);
    }
  };

  useEffect(() => {
    loadTeamPerformance(); // ✅ Load team stats
  }, []);

  const handleApprove = async (requestId: number) => {
    if (!confirm('Are you sure you want to approve this "not appropriate" request?')) {
      return;
    }

    try {
      setProcessingId(requestId);
      await approvalsAPI.approve(requestId);
      
      // Refresh both lists
      await Promise.all([loadApprovals(), loadTeamPerformance()]);
      
      alert('Request approved successfully!');
    } catch (err: any) {
      console.error('Error approving request', err);
      alert(err?.response?.data?.detail || 'Failed to approve request');
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectClick = (request: ApprovalRequest) => {
    setSelectedRequest(request);
    setFeedback('');
    setShowFeedbackModal(true);
  };

  const handleRejectSubmit = async () => {
    if (!selectedRequest) return;

    try {
      setProcessingId(selectedRequest.request_id);
      await approvalsAPI.reject(selectedRequest.request_id, {
        manager_feedback: feedback.trim() || undefined,
      });

      setShowFeedbackModal(false);
      setSelectedRequest(null);
      setFeedback('');

      // Refresh both lists
      await Promise.all([loadApprovals(), loadTeamPerformance()]);

      alert('Request rejected successfully!');
    } catch (err: any) {
      console.error('Error rejecting request', err);
      alert(err?.response?.data?.detail || 'Failed to reject request');
    } finally {
      setProcessingId(null);
    }
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    return `${diffDays} days ago`;
  };

  return (
    <AppLayout
      pageTitle="Sales Representatives"
      breadcrumb="ELVIS / Sales Representatives"
    >
      {/* ✅ NEW: Team Performance Section */}
      <Card>
        <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            Team Performance
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Overview of your sales representatives' activity
          </p>
        </div>

        {loadingReps ? (
          <p className="px-5 py-8 text-center text-sm text-slate-500">
            Loading team performance...
          </p>
        ) : reps.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-slate-500">
            No sales representatives assigned to you.
          </p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {reps.map((rep) => (
              <div
                key={rep.user_id}
                className="flex items-center justify-between px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-900/30"
              >
                <div className="flex-1">
                  <h3 className="font-medium text-slate-900 dark:text-slate-50">
                    {rep.username}
                  </h3>
                  <p className="text-sm text-slate-500">{rep.email}</p>
                </div>

                <div className="flex items-center gap-8 text-sm">
                  <div className="text-center">
                    <p className="font-semibold text-green-600 dark:text-green-400">
                      {rep.applied}
                    </p>
                    <p className="text-xs text-slate-500">Applied</p>
                  </div>

                  <div className="text-center">
                    <p className="font-semibold text-slate-600 dark:text-slate-400">
                      {rep.pending}
                    </p>
                    <p className="text-xs text-slate-500">Not Applied</p>
                  </div>

                  <div className="text-center">
                    <p className="font-semibold text-blue-600 dark:text-blue-400">
                      {rep.win_rate}%
                    </p>
                    <p className="text-xs text-slate-500">Win Rate</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Feedback Modal */}
      {showFeedbackModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl dark:bg-slate-800">
            <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-50">
              Reject Approval Request
            </h3>

            <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">
              You are rejecting the request from{' '}
              <strong>{selectedRequest.requester_name}</strong> to mark "
              {selectedRequest.job_title}" as not appropriate.
            </p>

            <div className="mb-4">
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Feedback (optional)
              </label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Explain why you're rejecting this request..."
                rows={4}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setShowFeedbackModal(false);
                  setSelectedRequest(null);
                  setFeedback('');
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleRejectSubmit}
                disabled={processingId === selectedRequest.request_id}
                className="bg-red-600 hover:bg-red-700"
              >
                {processingId === selectedRequest.request_id
                  ? 'Rejecting...'
                  : 'Reject Request'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
