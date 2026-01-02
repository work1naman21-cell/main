// src/pages/LeadsPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { Button } from '../components/ui/Button';
import { DataTable } from '../components/ui/DataTable';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Skeleton } from '../components/ui/Skeleton';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { Link } from 'react-router-dom';
import { jobsAPI } from '../services/api';
import { Job } from '../types/job';
import { 
  JOB_STATUS, 
  JobStatusValue, 
  STATUS_FILTER_OPTIONS, 
  toLeadStatus 
} from '../components/constants/jobStatus';

type StatusFilterValue = 'ALL' | JobStatusValue;

export function LeadsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>('ALL');
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 0
  });
  const [error, setError] = useState<string | null>(null);

  const debouncedSearch = useDebouncedValue(search, 300);

  // Fetch jobs or search when dependencies change
  useEffect(() => {
    if (debouncedSearch.trim()) {
      searchJobsByTitle();
    } else {
      fetchJobs();
    }
  }, [debouncedSearch, pagination.page, pagination.pageSize]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await jobsAPI.getMyJobs(pagination.page, pagination.pageSize);
      setJobs(response.data.jobs);
      setPagination(prev => ({
        ...prev,
        total: response.data.total,
        totalPages: response.data.total_pages
      }));
    } catch (err: any) {
      console.error('Error fetching jobs:', err);
      setError('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const searchJobsByTitle = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await jobsAPI.searchByTitle(
        debouncedSearch.trim(), 
        pagination.page, 
        pagination.pageSize
      );
      setJobs(response.data.jobs);
      setPagination(prev => ({
        ...prev,
        total: response.data.total,
        totalPages: response.data.total_pages
      }));
    } catch (err: any) {
      console.error('Error searching jobs:', err);
      setError('Failed to search jobs');
    } finally {
      setLoading(false);
    }
  };

  // Filter by status (search is handled by backend)
  const filteredJobs = useMemo(() => {
    if (statusFilter === 'ALL') return jobs;
    
    return jobs.filter((job) => {
      // Handle null status as "not applied"
      if (statusFilter === JOB_STATUS.NOT_APPLIED) {
        return !job.status || job.status === JOB_STATUS.NOT_APPLIED;
      }
      return job.status === statusFilter;
    });
  }, [jobs, statusFilter]);

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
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

  // Pagination handlers
  const handlePrevPage = () => {
    if (pagination.page > 1) {
      setPagination(prev => ({ ...prev, page: prev.page - 1 }));
    }
  };

  const handleNextPage = () => {
    if (pagination.page < pagination.totalPages) {
      setPagination(prev => ({ ...prev, page: prev.page + 1 }));
    }
  };

  // Reset filters
  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('ALL');
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  // Calculate pagination display
  const startIndex = (pagination.page - 1) * pagination.pageSize + 1;
  const endIndex = Math.min(pagination.page * pagination.pageSize, pagination.total);

  return (
    <AppLayout
      pageTitle="Leads"
      breadcrumb="ELVIS / Leads"
      actions={
        <Button variant="secondary" onClick={fetchJobs}>
          Refresh
        </Button>
      }
    >
      {/* Error message */}
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
          {error}
          <button 
            onClick={debouncedSearch.trim() ? searchJobsByTitle : fetchJobs}
            className="ml-2 font-medium underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-wrap gap-2">
          <div className="relative w-full max-w-xs">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by job title…"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilterValue)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {STATUS_FILTER_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2">
          <Button 
            variant="ghost" 
            className="text-xs"
            onClick={handleResetFilters}
          >
            Reset
          </Button>
        </div>
      </div>

      {/* Loading skeleton */}
      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : filteredJobs.length > 0 ? (
        <>
          <DataTable
            headers={[
              'Job Title',
              'Keywords',
              'Posted',
              'Status',
              'Actions'
            ]}
          >
            {filteredJobs.map((job) => (
              <tr
                key={job.job_id}
                className="hover:bg-slate-50/80 dark:hover:bg-slate-900/60"
              >
                <td className="max-w-md px-5 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-50">
                  <Link
                    to={`/leads/${job.job_id}`}
                    className="hover:text-brand-600 dark:hover:text-brand-400 line-clamp-2"
                  >
                    {job.job_title}
                  </Link>
                </td>
                <td className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex flex-wrap gap-1">
                    {job.keywords.slice(0, 3).map((keyword, idx) => (
                      <span 
                        key={idx}
                        className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {keyword}
                      </span>
                    ))}
                    {job.keywords.length > 3 && (
                      <span className="text-[10px] text-slate-400">
                        +{job.keywords.length - 3}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-2.5 text-xs text-slate-500">
                  {timeAgo(job.scraped_at)}
                </td>
                <td className="px-4 py-2.5">
                  <StatusBadge status={toLeadStatus(job.status)} />
                </td>
                <td className="px-5 py-2.5 text-right text-xs">
                  <Link to={`/leads/${job.job_id}`}>
                    <Button variant="ghost" className="px-2 text-xs">
                      View details
                    </Button>
                  </Link>
                </td>
              </tr>
            ))}
          </DataTable>

          {/* Pagination */}
          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
            <p>
              Showing {filteredJobs.length > 0 ? startIndex : 0}–{endIndex} of {pagination.total.toLocaleString()} leads
              {debouncedSearch.trim() && ` (searching for "${debouncedSearch}")`}
            </p>
            <div className="inline-flex gap-1">
              <Button 
                variant="ghost" 
                className="px-3 text-xs"
                onClick={handlePrevPage}
                disabled={pagination.page === 1}
              >
                Prev
              </Button>
              <span className="flex items-center px-3 text-xs font-medium text-slate-700 dark:text-slate-300">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button 
                variant="ghost" 
                className="px-3 text-xs"
                onClick={handleNextPage}
                disabled={pagination.page === pagination.totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      ) : (
        <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-slate-200 dark:border-slate-800">
          <div className="text-center">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-50">
              No leads found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {search ? `No results for "${search}"` : 'Check your keyword settings'}
            </p>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
