// src/constants/jobStatus.ts

/**
 * Job Status Constants - Single Source of Truth
 * Following SOLID principles to prevent discrepancies across the application
 */

// Backend API status values (must match backend exactly)
export const JOB_STATUS = {
  APPLIED: 'applied',
  NOT_APPLIED: 'not applied',
  NOT_APPROPRIATE: 'not appropriate',
  PENDING_APPROVAL: 'pending_approval',
} as const;

// Type for backend status values
export type JobStatusValue = typeof JOB_STATUS[keyof typeof JOB_STATUS];

// Frontend display enum for StatusBadge component
export const LEAD_STATUS = {
  APPLIED: 'APPLIED',
  NOT_APPLIED: 'NOT_APPLIED',
  NOT_APPROPRIATE: 'NOT_APPROPRIATE',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
} as const;

export type LeadStatusType = typeof LEAD_STATUS[keyof typeof LEAD_STATUS];

// Display labels for UI
export const JOB_STATUS_LABELS: Record<JobStatusValue, string> = {
  [JOB_STATUS.APPLIED]: 'Applied',
  [JOB_STATUS.NOT_APPLIED]: 'Not Applied',
  [JOB_STATUS.NOT_APPROPRIATE]: 'Not Appropriate',
  [JOB_STATUS.PENDING_APPROVAL]: 'Pending Approval',
};

// Status badge configuration
export const STATUS_BADGE_CONFIG: Record<LeadStatusType, { label: string; classes: string }> = {
  [LEAD_STATUS.APPLIED]: {
    label: 'Applied',
    classes:
      'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30',
  },
  [LEAD_STATUS.NOT_APPLIED]: {
    label: 'Not Applied',
    classes:
      'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/30',
  },
  [LEAD_STATUS.NOT_APPROPRIATE]: {
    label: 'Not Appropriate',
    classes:
      'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/30',
  },
  [LEAD_STATUS.PENDING_APPROVAL]: {
    label: 'Pending Approval',
    classes:
      'bg-yellow-50 text-yellow-700 ring-yellow-600/20 dark:bg-yellow-500/10 dark:text-yellow-300 dark:ring-yellow-400/30',
  },
};

// Helper: Convert backend status to frontend LeadStatus
export function toLeadStatus(status: string | null): LeadStatusType {
  if (status === JOB_STATUS.APPLIED) return LEAD_STATUS.APPLIED;
  if (status === JOB_STATUS.NOT_APPROPRIATE) return LEAD_STATUS.NOT_APPROPRIATE;
  if (status === JOB_STATUS.PENDING_APPROVAL) return LEAD_STATUS.PENDING_APPROVAL;
  return LEAD_STATUS.NOT_APPLIED;
}

// Helper: Get display label for any status
export function getStatusLabel(status: string | null): string {
  if (!status) return JOB_STATUS_LABELS[JOB_STATUS.NOT_APPLIED];
  return JOB_STATUS_LABELS[status as JobStatusValue] || 'Unknown';
}

// Filter options for status dropdown
export const STATUS_FILTER_OPTIONS = [
  { value: 'ALL', label: 'All statuses' },
  { value: JOB_STATUS.APPLIED, label: JOB_STATUS_LABELS[JOB_STATUS.APPLIED] },
  { value: JOB_STATUS.NOT_APPLIED, label: JOB_STATUS_LABELS[JOB_STATUS.NOT_APPLIED] },
  { value: JOB_STATUS.NOT_APPROPRIATE, label: JOB_STATUS_LABELS[JOB_STATUS.NOT_APPROPRIATE] },
] as const;

// Status select options for job detail page (don't include pending_approval - it's set by system)
export const STATUS_SELECT_OPTIONS = [
  { value: JOB_STATUS.NOT_APPLIED, label: JOB_STATUS_LABELS[JOB_STATUS.NOT_APPLIED] },
  { value: JOB_STATUS.APPLIED, label: JOB_STATUS_LABELS[JOB_STATUS.APPLIED] },
  { value: JOB_STATUS.NOT_APPROPRIATE, label: JOB_STATUS_LABELS[JOB_STATUS.NOT_APPROPRIATE] },
  // Note: PENDING_APPROVAL is not included - it's automatically set when approval is requested
] as const;
