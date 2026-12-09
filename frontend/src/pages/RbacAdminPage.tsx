import React, { useEffect, useState } from 'react';
import { AlertTriangle, Lock, ShieldAlert, ShieldCheck, Unlock } from 'lucide-react';
import { authApi } from '../api/authApi';
import { extractApiError } from '../api/axiosClient';
import { rbacApi } from '../api/rbacApi';
import { StatusBadge } from '../components/common/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { RbacMatrixResponse, UserAccountDto, UserStatus } from '../types/hrms';
import { formatDate } from '../utils/formatters';

export const RbacAdminPage: React.FC = () => {
  const { user, refreshSession } = useAuth();
  const [matrix, setMatrix] = useState<RbacMatrixResponse | null>(null);
  const [users, setUsers] = useState<UserAccountDto[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadData = async () => {
    const [m, u] = await Promise.all([rbacApi.getMatrix(), rbacApi.listUsers()]);
    setMatrix(m);
    setUsers(u);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleTogglePermission = async (roleId: number, permissionId: number, currentEnabled: boolean) => {
    setFeedback(null);
    try {
      await rbacApi.togglePermission(roleId, permissionId, !currentEnabled);
      setFeedback({
        type: 'ok',
        text: 'Permission updated in MySQL. Active JWT sessions reflect this change on their very next API call.',
      });
      await loadData();
      await refreshSession();
    } catch (err) {
      setFeedback({ type: 'err', text: extractApiError(err) });
    }
  };

  const handleUserStatus = async (userId: number, status: UserStatus) => {
    setFeedback(null);
    try {
      await rbacApi.updateUserStatus(userId, status);
      setFeedback({
        type: 'ok',
        text:
          status === 'ACTIVE'
            ? 'User account activated.'
            : `User set to ${status} and active JWT sessions revoked immediately.`,
      });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'err', text: extractApiError(err) });
    }
  };

  const handleRoleChange = async (userId: number, roleName: string) => {
    setFeedback(null);
    try {
      await rbacApi.updateUserRoles(userId, [roleName]);
      setFeedback({ type: 'ok', text: `User role updated to ${roleName}.` });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'err', text: extractApiError(err) });
    }
  };

  const handleInvalidateAll = async () => {
    setFeedback(null);
    try {
      const res = await authApi.invalidateAllSessions();
      setFeedback({
        type: 'ok',
        text: `Invalidated ${res.revokedTokensCount} active JWT tokens from jwt_tokens table.`,
      });
    } catch (err) {
      setFeedback({ type: 'err', text: extractApiError(err) });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Live Role × Permission Matrix
            </h2>
            <p className="text-xs text-slate-500">
              Every HTTP request verifies JWT in MySQL and resolves permissions dynamically—revocations apply instantly.
            </p>
          </div>
        </div>
        <button
          onClick={handleInvalidateAll}
          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300"
        >
          <ShieldAlert className="h-4 w-4" />
          Invalidate All JWT Sessions
        </button>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300'
              : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300'
          }`}
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {feedback.text}
        </div>
      )}

      {/* Matrix Grid */}
      {matrix && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Permission Code</th>
                  {matrix.roles.map((r) => (
                    <th key={r.roleId} className="px-4 py-3 text-center">
                      {r.roleName}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {matrix.permissions.map((p) => (
                  <tr key={p.permissionId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-3 font-mono text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                      {p.permissionCode}
                    </td>
                    {matrix.roles.map((r) => {
                      const enabled = r.permissions.includes(p.permissionCode);
                      return (
                        <td key={r.roleId} className="px-4 py-3 text-center">
                          <button
                            onClick={() => handleTogglePermission(r.roleId, p.permissionId, enabled)}
                            className={`inline-flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
                              enabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                            }`}
                          >
                            <span
                              className={`h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                                enabled ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* User Account Status & Role Controls */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">User Account & Access Controls</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
              <tr>
                <th className="px-4 py-3">User / Employee</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Last Login</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => {
                const isSelf = u.userId === user?.userId;
                return (
                  <tr key={u.userId}>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900 dark:text-white">{u.fullName}</div>
                      <div className="text-[11px] text-slate-500">
                        {u.employeeCode} • {u.departmentName}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{u.email}</td>
                    <td className="px-4 py-3">
                      <select
                        disabled={isSelf}
                        value={u.roles[0] || 'EMPLOYEE'}
                        onChange={(e) => handleRoleChange(u.userId, e.target.value)}
                        className="rounded border border-slate-300 bg-white px-2 py-1 text-xs disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800"
                      >
                        <option value="EMPLOYEE">EMPLOYEE</option>
                        <option value="MANAGER">MANAGER</option>
                        <option value="HR">HR</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-slate-500">
                      {u.lastLoginAt ? formatDate(u.lastLoginAt) : 'Never'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={u.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {!isSelf && (
                        <div className="inline-flex gap-1.5">
                          {u.status === 'ACTIVE' ? (
                            <button
                              onClick={() => handleUserStatus(u.userId, 'LOCKED')}
                              className="inline-flex items-center gap-1 rounded bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
                            >
                              <Lock className="h-3 w-3" /> Lock
                            </button>
                          ) : (
                            <button
                              onClick={() => handleUserStatus(u.userId, 'ACTIVE')}
                              className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                            >
                              <Unlock className="h-3 w-3" /> Activate
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
