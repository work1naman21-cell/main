// src/components/ui/StatusBadge.tsx
import React from 'react';
import clsx from 'clsx';
import { LeadStatusType, STATUS_BADGE_CONFIG, LEAD_STATUS } from '../constants/jobStatus';

export type LeadStatus = LeadStatusType;

interface StatusBadgeProps {
  status: LeadStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_BADGE_CONFIG[status];

  if (!config) {
    // Fallback for unexpected status
    return (
      <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ring-slate-300 text-slate-600">
        {status}
      </span>
    );
  }

  const { label, classes } = config;

  // Render different icon based on status
  const renderIcon = () => {
    if (status === LEAD_STATUS.PENDING_APPROVAL) {
      // Spinning clock icon for pending approval
      return (
        <svg
          className="h-3.5 w-3.5 animate-spin"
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
      );
    }

    // Default dot icon for other statuses
    return <span className="h-1.5 w-1.5 rounded-full bg-current" />;
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
        classes
      )}
    >
      {renderIcon()}
      {label}
    </span>
  );
}
