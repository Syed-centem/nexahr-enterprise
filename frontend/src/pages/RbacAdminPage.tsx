import React, { useEffect, useState } from 'react';
import { Lock, ShieldAlert, ShieldCheck, Unlock } from 'lucide-react';
import { authApi } from '../api/authApi';
import { extractApiError } from '../api/axiosClient';
import { rbacApi } from '../api/rbacApi';
import { StatusBadge } from '../components/common/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { RbacMatrixResponse, UserAccountDto, UserStatus } from '../types/hrms';
import { formatDate } from '../utils/formatters';

const PERMISSION_DESC: Record<string, string> = {
  PROFILE_VIEW_SELF: 'View own employee profile',
  PROFILE_UPDATE_SELF: 'Update own contact details',
  ATTENDANCE_MARK: 'Check-in / Check-out & submit timesheets',
  LEAVE_APPLY: 'Apply & cancel leave requests',
  TEAM_VIEW: 'View direct report rosters & queues',
  LEAVE_REVIEW_TEAM: 'Approve/reject direct team leaves & timesheets',
  EMPLOYEE_CREATE: 'Onboard new employees & org units',
  EMPLOYEE_UPDATE: 'Edit employee records & reporting hierarchy',
  SALARY_MANAGE: 'Configure salaries, run payroll & mark paid',
  ROLE_MANAGE: 'Modify live RBAC matrix & invalidate sessions',
};

export const RbacAdminPage: React.FC = () => {
  const { user, refreshSession } = useAuth();
  const toast = useToast();
  const [matrix, setMatrix] = useState<RbacMatrixResponse | null>(null);
  const [users, setUsers] = useState<UserAccountDto[]>([]);

  const loadData = async () => {
    const [m, u] = await Promise.all([rbacApi.getMatrix(), rbacApi.listUsers()]);
    setMatrix(m);
    setUsers(u);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleTogglePermission = async (roleId: number, permissionId: number, currentEnabled: boolean) => {
    try {
      await rbacApi.togglePermission(roleId, permissionId, !currentEnabled);
      toast.success(
        'RBAC policy updated',
        'Active JWT sessions reflect this permission change immediately.'
      );
      await loadData();
      await refreshSession();
    } catch (err) {
      toast.error('Permission update blocked', extractApiError(err));
    }
  };

  const handleUserStatus = async (userId: number, status: UserStatus) => {
    try {
      await rbacApi.updateUserStatus(userId, status);
      toast.success(
        `Account ${status}`,
        status === 'ACTIVE'
          ? 'User can now authenticate.'
          : 'Active JWT tokens for this user were revoked immediately.'
      );
      await loadData();
    } catch (err) {
      toast.error('Status update failed', extractApiError(err));
    }
  };

  const handleRoleChange = async (userId: number, roleName: string) => {
    try {
      await rbacApi.updateUserRoles(userId, [roleName]);
      toast.success('Role updated', `Assigned ${roleName} role.`);
      await loadData();
    } catch (err) {
      toast.error('Role update failed', extractApiError(err));
    }
  };

  const handleInvalidateAll = async () => {
    try {
      const res = await authApi.invalidateAllSessions();
      toast.info(
        'Global session reset',
        `Revoked ${res.revokedTokensCount} active JWT tokens from jwt_tokens.`
      );
    } catch (err) {
      toast.error('Reset failed', extractApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Live Role × Permission Matrix
            </h2>
            <p className="text-xs text-slate-500">
              Every HTTP request verifies JWT in MySQL and resolves permissions dynamically—revocations apply instantly.
            </p>
          </div>
        </div>
        <button
          onClick={handleInvalidateAll}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300"
        >
          <ShieldAlert className="h-4 w-4" />
          Invalidate All JWT Sessions
        </button>
      </div>

      {/* Matrix Grid */}
      {matrix && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900/90">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/90 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3.5">Permission & Scope</th>
                  {matrix.roles.map((r) => (
                    <th key={r.roleId} className="px-4 py-3.5 text-center">
                      {r.roleName}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {matrix.permissions.map((p) => (
                  <tr key={p.permissionId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-3">
                      <div className="font-mono text-[11px] font-semibold text-slate-900 dark:text-white">
                        {p.permissionCode}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {PERMISSION_DESC[p.permissionCode] || 'API capability'}
                      </div>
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

      {/* User Account Controls */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900/90">
        <div className="border-b border-slate-200/80 px-5 py-3.5 dark:border-slate-800">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            User Account & Access Controls
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/90 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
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
                        <span className="font-mono">{u.employeeCode}</span> • {u.departmentName}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{u.email}</td>
                    <td className="px-4 py-3">
                      <select
                        disabled={isSelf}
                        value={u.roles[0] || 'EMPLOYEE'}
                        onChange={(e) => handleRoleChange(u.userId, e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800"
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
                              className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
                            >
                              <Lock className="h-3 w-3" /> Lock
                            </button>
                          ) : (
                            <button
                              onClick={() => handleUserStatus(u.userId, 'ACTIVE')}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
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
