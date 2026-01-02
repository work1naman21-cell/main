// src/pages/AllLeadsPage.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { DataTable } from '../components/ui/DataTable';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { allLeadsAPI, managerAPI, jobsAPI, adminAPI } from '../services/api';

// ✅ Updated to match backend response
type Lead = {
  job_id: string; // ✅ Changed from number to string - job_id is a string in DB and can be >20 digits
  job_title: string;
  job_url: string | null;
  description_preview: string | null;  // ✅ Changed from company_name
  scraped_at: string | null;           // ✅ Only date field
  status: string;
  assigned_rep: {
    rep_id: number;
    rep_name: string;
    rep_email: string;
  } | null;
};

type Stats = {
  total: number;
  applied: number;
  pending: number;
  not_appropriate: number;
  unassigned: number;
};

export function AllLeadsPage() {
  const navigate = useNavigate();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300); // Debounce search by 300ms
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [managerFilter, setManagerFilter] = useState<number | null>(null);
  const [repFilter, setRepFilter] = useState<number | null>(null);

  // Data for filters
  const [managers, setManagers] = useState<Array<{ user_id: number; username: string; email: string }>>([]);
  const [reps, setReps] = useState<Array<{ user_id: number; username: string; email: string; manager_id: number | null }>>([]);

  // Get user role for role-based API routing
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const role: string | undefined = user?.role;

  const loadData = async (overridePage?: number) => {
    try {
      setLoading(true);
      setError(null);

      const currentPage = overridePage !== undefined ? overridePage : page;
      const params: any = {
        page: currentPage,
        page_size: pageSize,
      };

      if (debouncedSearch) params.search = debouncedSearch;
      if (statusFilter) params.status = statusFilter;
      
      // Admin-only filters
      if (role === 'admin') {
        if (managerFilter) params.manager_id = managerFilter;
        if (repFilter) params.rep_id = repFilter;
      }

      // Stats endpoint - managers use /manager/stats, admins use /all-leads/stats with optional filters
      const statsParams: any = {};
      let statsEndpoint;
      if (role === 'admin') {
        // Admin can filter stats by manager/rep
        if (managerFilter) statsParams.manager_id = managerFilter;
        if (repFilter) statsParams.rep_id = repFilter;
        statsEndpoint = allLeadsAPI.getStats(statsParams);
      } else if (role === 'manager') {
        // Manager uses manager stats endpoint
        statsEndpoint = managerAPI.getStats();
      } else {
        // Rep uses jobs stats endpoint
        statsEndpoint = jobsAPI.getStats();
      }

      const [leadsRes, statsRes] = await Promise.all([
        // Managers and admins use all-leads endpoint (admins can filter by manager/rep)
        role === 'manager' || role === 'admin'
          ? allLeadsAPI.getAllLeads(params)
          : jobsAPI.getMyJobs(currentPage, pageSize),
        statsEndpoint,
      ]);

      setLeads(leadsRes.data.leads || leadsRes.data.jobs || []);
      setTotalPages(leadsRes.data.total_pages || 1);
      
      // Transform stats response to match Stats type
      const statsData = statsRes.data || {};
      setStats({
        total: statsData.total || 0,
        applied: statsData.applied || 0,
        pending: statsData.pending || 0,
        not_appropriate: statsData.not_appropriate || 0,
        unassigned: statsData.unassigned || 0,
      });
    } catch (err: any) {
      console.error('Error loading all leads', err);
      setError(err?.response?.data?.detail || 'Failed to load leads');
    } finally {
      setLoading(false);
    }
  };

  // Load managers and reps for filters (admin only)
  useEffect(() => {
    if (role === 'admin') {
      loadFilterData();
    }
  }, [role]);

  // Load data when page, filters, or debounced search change
  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, statusFilter, managerFilter, repFilter, debouncedSearch]);

  const loadFilterData = async () => {
    try {
      const [managersRes, repsRes] = await Promise.all([
        adminAPI.getManagers(),
        adminAPI.getReps(),
      ]);
      setManagers(managersRes.data);
      setReps(repsRes.data);
    } catch (err: any) {
      console.error('Error loading filter data:', err);
    }
  };

  // Reset page when debounced search changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const handleSearch = async () => {
    setPage(1);
    // Trigger immediate search with current search value
    await loadData(1);
  };

  const handleClearFilters = () => {
    setSearch('');
    setStatusFilter('');
    setManagerFilter(null);
    setRepFilter(null);
    setPage(1);
  };

  // Handle manager filter change
  const handleManagerFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setManagerFilter(value ? Number(value) : null);
    setRepFilter(null); // Clear rep filter when manager changes
    setPage(1);
  };

  // Handle rep filter change
  const handleRepFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setRepFilter(value ? Number(value) : null);
    setPage(1);
  };

  // Get filtered reps based on selected manager
  const getFilteredReps = () => {
    if (managerFilter) {
      return reps.filter(rep => rep.manager_id === managerFilter);
    }
    return reps;
  };

  // Handle status filter change - reset page (loadData will be triggered by useEffect)
  const handleStatusFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
    setPage(1);
  };

  const getStatusBadge = (status: string) => {
    // Normalize status: convert spaces to underscores for consistent key lookup
    // Backend returns: "applied", "not applied", "not appropriate" (with spaces)
    // Frontend uses: "applied", "not_applied", "not_appropriate" (with underscores)
    const normalizedStatus = status?.replace(/\s+/g, '_') || 'not_applied';
    
    const styles = {
      applied: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
      not_applied: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
      // ✅ COMMENTED OUT: pending_approval styling - kept for future scope
      // pending_approval: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
      not_appropriate:
        'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    };

    const labels = {
      applied: 'Applied',
      not_applied: 'Not Applied',
      // ✅ COMMENTED OUT: pending_approval label - kept for future scope
      // pending_approval: 'Pending Approval',
      not_appropriate: 'Not Appropriate',
    };

    return (
      <span
        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
          styles[normalizedStatus as keyof typeof styles] || styles.not_applied
        }`}
      >
        {labels[normalizedStatus as keyof typeof labels] || status}
      </span>
    );
  };

  return (
    <AppLayout
      pageTitle="Leads"
      breadcrumb="ELVIS / Leads"
      actions={
        <Button onClick={handleClearFilters} variant="secondary">
          Clear filters
        </Button>
      }
    >
      {/* Stats Cards */}
      {stats && (
        <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-4">
            <p className="text-xs text-slate-500">Total Leads</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-50">
              {stats.total}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-slate-500">Applied</p>
            <p className="mt-1 text-2xl font-semibold text-green-600 dark:text-green-400">
              {stats.applied}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-slate-500">Not Applied</p>
            <p className="mt-1 text-2xl font-semibold text-gray-600 dark:text-gray-400">
              {stats.pending}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-slate-500">Not Appropriate</p>
            <p className="mt-1 text-2xl font-semibold text-yellow-600 dark:text-yellow-400">
              {stats.not_appropriate}
            </p>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card className="mb-4 p-4">
        <div className={`grid gap-3 ${role === 'admin' ? 'sm:grid-cols-2 lg:grid-cols-5' : 'sm:grid-cols-3'}`}>
          <div>
            <input
              type="text"
              placeholder="Search by job title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
          <div>
            <select
              value={statusFilter}
              onChange={handleStatusFilterChange}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">All Statuses</option>
              <option value="applied">Applied</option>
              <option value="not_applied">Not Applied</option>
              {/* ✅ COMMENTED OUT: Pending Approval filter - kept for future scope */}
              {/* <option value="pending_approval">Pending Approval</option> */}
              <option value="not_appropriate">Not Appropriate</option>
            </select>
          </div>
          {role === 'admin' && (
            <>
              <div>
                <select
                  value={managerFilter || ''}
                  onChange={handleManagerFilterChange}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="">All</option>
                  {managers.map((m) => (
                    <option key={m.user_id} value={m.user_id}>
                      {m.username}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <select
                  value={repFilter || ''}
                  onChange={handleRepFilterChange}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  disabled={!managerFilter}
                >
                  <option value="">All Reps</option>
                  {getFilteredReps().map((r) => (
                    <option key={r.user_id} value={r.user_id}>
                      {r.username}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}
          <div>
            <Button onClick={handleSearch} className="w-full">
              Search
            </Button>
          </div>
        </div>
      </Card>

      {/* Leads Table */}
      <Card>
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {loading ? (
          <p className="px-5 py-8 text-center text-sm text-slate-500">Loading leads...</p>
        ) : leads.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-slate-500">
            No leads found matching your criteria.
          </p>
        ) : (
          <>
            <DataTable
              headers={['Job Title', 'Description', 'Status', 'Assigned To', 'Scraped Date']}
            >
              {leads.map((lead) => (
                <tr
                  key={lead.job_id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-900/60"
                >
                  {/* Job Title Column */}
                  <td className="max-w-xs px-5 py-2.5">
                    <button
                      onClick={() => navigate(`/leads/${lead.job_id}`)}
                      className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400 text-left"
                    >
                      {lead.job_title}
                    </button>
                  </td>

                  {/* Description Preview Column */}
                  <td className="max-w-md px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300">
                    {lead.description_preview || 'No description'}
                  </td>

                  {/* Status Column */}
                  <td className="px-4 py-2.5">{getStatusBadge(lead.status)}</td>

                  {/* Assigned To Column */}
                  <td className="px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300">
                    {lead.assigned_rep ? (
                      <div>
                        <p className="font-medium">{lead.assigned_rep.rep_name}</p>
                        <p className="text-xs text-slate-500">
                          {lead.assigned_rep.rep_email}
                        </p>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">Unassigned</span>
                    )}
                  </td>

                  {/* Date Column */}
                  <td className="px-4 py-2.5 text-xs text-slate-500">
                    {lead.scraped_at
                      ? new Date(lead.scraped_at).toLocaleDateString()
                      : 'N/A'}
                  </td>
                </tr>
              ))}
            </DataTable>

            {/* Pagination */}
            <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3 dark:border-slate-800">
              <p className="text-xs text-slate-500">
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </AppLayout>
  );
}
