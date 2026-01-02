import React from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export function SettingsPage() {
  return (
    <AppLayout
      pageTitle="Settings"
      breadcrumb="ELVIS / Settings"
      actions={<Button variant="primary">Save changes</Button>}
    >
      <div className="max-w-3xl space-y-4">
        <Card>
          <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
            Notification preferences
          </h2>
          <div className="space-y-2 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-brand-600" />
              <span>Email me when a lead is assigned to me</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-brand-600" />
              <span>Email me when my status changes are approved</span>
            </label>
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}


