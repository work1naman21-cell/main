// src/pages/AdminPanelPage.tsx
import React, { useEffect, useState } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { DataTable } from '../components/ui/DataTable';
import { adminAPI } from '../services/api';

type Manager = {
  user_id: number;
  email: string;
  username: string;
  role: string;
  rep_count: number;
};

type Rep = {
  user_id: number;
  email: string;
  username: string;
  role: string;
  manager_id: number | null;
  manager_name: string | null;
  manager_email: string | null;
};

type ManagerFormData = {
  email: string;
  username: string;
  password: string;
};

type RepFormData = {
  email: string;
  username: string;
  password: string;
  manager_id: number;
};

export function AdminPanelPage() {
  const [activeTab, setActiveTab] = useState<'managers' | 'reps'>('managers');
  const [managers, setManagers] = useState<Manager[]>([]);
  const [reps, setReps] = useState<Rep[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Modal states
  const [showManagerModal, setShowManagerModal] = useState(false);
  const [showRepModal, setShowRepModal] = useState(false);
  const [showReassignModal, setShowReassignModal] = useState(false);
  const [editingManager, setEditingManager] = useState<Manager | null>(null);
  const [editingRep, setEditingRep] = useState<Rep | null>(null);
  const [reassigningRep, setReassigningRep] = useState<Rep | null>(null);
  
  // Form states
  const [managerForm, setManagerForm] = useState<ManagerFormData>({
    email: '',
    username: '',
    password: '',
  });
  const [repForm, setRepForm] = useState<RepFormData>({
    email: '',
    username: '',
    password: '',
    manager_id: 0,
  });
  const [selectedManagerId, setSelectedManagerId] = useState<number>(0);
  const [managerFilter, setManagerFilter] = useState<number | null>(null);

  useEffect(() => {
    loadData();
  }, [activeTab, managerFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [managersRes, repsRes] = await Promise.all([
        adminAPI.getManagers(),
        adminAPI.getReps(managerFilter || undefined),
      ]);
      
      setManagers(managersRes.data);
      setReps(repsRes.data);
    } catch (err: any) {
      console.error('Error loading admin data:', err);
      setError(err?.response?.data?.detail || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateManager = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingManager) {
        await adminAPI.updateManager(editingManager.user_id, {
          email: managerForm.email,
          username: managerForm.username,
          ...(managerForm.password && { password: managerForm.password }),
        });
        alert('Manager updated successfully');
      } else {
        await adminAPI.createManager(managerForm);
        alert('Manager created successfully');
      }
      setShowManagerModal(false);
      resetManagerForm();
      loadData();
    } catch (err: any) {
      alert(err?.response?.data?.detail || 'Failed to save manager');
    }
  };

  const handleCreateRep = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingRep) {
        await adminAPI.updateRep(editingRep.user_id, {
          email: repForm.email,
          username: repForm.username,
          manager_id: repForm.manager_id,
          ...(repForm.password && { password: repForm.password }),
        });
        alert('Rep updated successfully');
      } else {
        await adminAPI.createRep(repForm);
        alert('Rep created successfully');
      }
      setShowRepModal(false);
      resetRepForm();
      loadData();
    } catch (err: any) {
      alert(err?.response?.data?.detail || 'Failed to save rep');
    }
  };

  const handleDeleteManager = async (id: number) => {
    if (!confirm('Are you sure you want to delete this manager?')) return;
    
    try {
      await adminAPI.deleteManager(id);
      alert('Manager deleted successfully');
      loadData();
    } catch (err: any) {
      alert(err?.response?.data?.detail || 'Failed to delete manager');
    }
  };

  const handleReassignRep = async () => {
    if (!reassigningRep || !selectedManagerId) return;
    
    try {
      await adminAPI.reassignRep(reassigningRep.user_id, selectedManagerId);
      alert('Rep reassigned successfully');
      setShowReassignModal(false);
      setReassigningRep(null);
      setSelectedManagerId(0);
      loadData();
    } catch (err: any) {
      alert(err?.response?.data?.detail || 'Failed to reassign rep');
    }
  };

  const openEditManager = (manager: Manager) => {
    setEditingManager(manager);
    setManagerForm({
      email: manager.email,
      username: manager.username,
      password: '',
    });
    setShowManagerModal(true);
  };

  const openEditRep = (rep: Rep) => {
    setEditingRep(rep);
    setRepForm({
      email: rep.email,
      username: rep.username,
      password: '',
      manager_id: rep.manager_id || 0,
    });
    setShowRepModal(true);
  };

  const resetManagerForm = () => {
    setManagerForm({ email: '', username: '', password: '' });
    setEditingManager(null);
  };

  const resetRepForm = () => {
    setRepForm({ email: '', username: '', password: '', manager_id: 0 });
    setEditingRep(null);
  };

  return (
    <AppLayout
      pageTitle="Users"
      breadcrumb="ELVIS / Users"
      actions={
        <Button
          onClick={() => {
            if (activeTab === 'managers') {
              resetManagerForm();
              setShowManagerModal(true);
            } else {
              resetRepForm();
              setShowRepModal(true);
            }
          }}
        >
          {activeTab === 'managers' ? 'Create Sales Manager' : 'Create Sales Representative'}
        </Button>
      }
    >
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
          {error}
          <button
            onClick={loadData}
            className="ml-2 font-medium underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab('managers')}
            className={`border-b-2 px-4 py-2 text-sm font-medium transition ${
              activeTab === 'managers'
                ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
            }`}
          >
            Sales Managers
          </button>
          <button
            onClick={() => setActiveTab('reps')}
            className={`border-b-2 px-4 py-2 text-sm font-medium transition ${
              activeTab === 'reps'
                ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
            }`}
          >
            Sales Representatives
          </button>
        </div>
      </div>

      {/* Sales Managers Tab */}
      {activeTab === 'managers' && (
        <Card>
          {loading ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500">Loading sales managers...</p>
          ) : managers.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500">No sales managers found.</p>
          ) : (
            <DataTable headers={['ID', 'Email', 'Username', 'Rep Count', 'Actions']}>
              {managers.map((manager) => (
                <tr
                  key={manager.user_id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-900/60"
                >
                  <td className="px-5 py-2.5 text-sm">{manager.user_id}</td>
                  <td className="px-4 py-2.5 text-sm">{manager.email}</td>
                  <td className="px-4 py-2.5 text-sm">{manager.username}</td>
                  <td className="px-4 py-2.5 text-sm">{manager.rep_count}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        className="text-xs px-2 py-1"
                        onClick={() => openEditManager(manager)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="secondary"
                        className="text-xs px-2 py-1 text-red-600 hover:text-red-700 dark:text-red-400"
                        onClick={() => handleDeleteManager(manager.user_id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </DataTable>
          )}
        </Card>
      )}

      {/* Reps Tab */}
      {activeTab === 'reps' && (
        <>
          {/* Manager Filter */}
          <Card className="mb-4 p-4">
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Filter by Manager:
              </label>
              <select
                value={managerFilter || ''}
                onChange={(e) => setManagerFilter(e.target.value ? Number(e.target.value) : null)}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="">All</option>
                {managers.map((m) => (
                  <option key={m.user_id} value={m.user_id}>
                    {m.username} ({m.email})
                  </option>
                ))}
              </select>
            </div>
          </Card>

          <Card>
            {loading ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500">Loading sales representatives...</p>
            ) : reps.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500">No sales representatives found.</p>
            ) : (
              <DataTable headers={['ID', 'Email', 'Username', 'Manager', 'Actions']}>
                {reps.map((rep) => (
                  <tr
                    key={rep.user_id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-900/60"
                  >
                    <td className="px-5 py-2.5 text-sm">{rep.user_id}</td>
                    <td className="px-4 py-2.5 text-sm">{rep.email}</td>
                    <td className="px-4 py-2.5 text-sm">{rep.username}</td>
                    <td className="px-4 py-2.5 text-sm">
                      {rep.manager_name ? (
                        <div>
                          <p className="font-medium">{rep.manager_name}</p>
                          <p className="text-xs text-slate-500">{rep.manager_email}</p>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          className="text-xs px-2 py-1"
                          onClick={() => openEditRep(rep)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="secondary"
                          className="text-xs px-2 py-1"
                          onClick={() => {
                            setReassigningRep(rep);
                            setSelectedManagerId(rep.manager_id || 0);
                            setShowReassignModal(true);
                          }}
                        >
                          Reassign
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </DataTable>
            )}
          </Card>
        </>
      )}

      {/* Manager Modal */}
      {showManagerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-50">
              {editingManager ? 'Edit Sales Manager' : 'Create Sales Manager'}
            </h2>
            <form onSubmit={handleCreateManager}>
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={managerForm.email}
                    onChange={(e) => setManagerForm({ ...managerForm, email: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    value={managerForm.username}
                    onChange={(e) => setManagerForm({ ...managerForm, username: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Password {editingManager && '(leave blank to keep current)'}
                  </label>
                  <input
                    type="password"
                    required={!editingManager}
                    value={managerForm.password}
                    onChange={(e) => setManagerForm({ ...managerForm, password: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setShowManagerModal(false);
                    resetManagerForm();
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit">{editingManager ? 'Update' : 'Create'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rep Modal */}
      {showRepModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-50">
              {editingRep ? 'Edit Sales Representative' : 'Create Sales Representative'}
            </h2>
            <form onSubmit={handleCreateRep}>
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={repForm.email}
                    onChange={(e) => setRepForm({ ...repForm, email: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    value={repForm.username}
                    onChange={(e) => setRepForm({ ...repForm, username: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Manager
                  </label>
                  <select
                    required
                    value={repForm.manager_id}
                    onChange={(e) => setRepForm({ ...repForm, manager_id: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value={0}>Select Manager</option>
                    {managers.map((m) => (
                      <option key={m.user_id} value={m.user_id}>
                        {m.username} ({m.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Password {editingRep && '(leave blank to keep current)'}
                  </label>
                  <input
                    type="password"
                    required={!editingRep}
                    value={repForm.password}
                    onChange={(e) => setRepForm({ ...repForm, password: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setShowRepModal(false);
                    resetRepForm();
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit">{editingRep ? 'Update' : 'Create'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reassign Modal */}
      {showReassignModal && reassigningRep && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-50">
              Reassign Sales Representative
            </h2>
            <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">
              Reassign <strong>{reassigningRep.username}</strong> to a new sales manager
            </p>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  New Manager
                </label>
                <select
                  required
                  value={selectedManagerId}
                  onChange={(e) => setSelectedManagerId(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value={0}>Select Manager</option>
                  {managers.map((m) => (
                    <option key={m.user_id} value={m.user_id}>
                      {m.username} ({m.email})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setShowReassignModal(false);
                  setReassigningRep(null);
                  setSelectedManagerId(0);
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleReassignRep} disabled={!selectedManagerId}>
                Reassign
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

