import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarPlus, Check, X } from 'lucide-react';
import { extractApiError } from '../api/axiosClient';
import { leaveApi } from '../api/leaveApi';
import { StatusBadge } from '../components/common/StatusBadge';
import { LeaveApplyDrawer } from '../components/leave/LeaveApplyDrawer';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { LeaveBalanceDto, LeaveRequestDto, LeaveStatus, LeaveTypeDto } from '../types/hrms';
import { formatDate } from '../utils/formatters';

export const LeavePage: React.FC = () => {
  const { user, hasPermission } = useAuth();
  const toast = useToast();
  const [leaveTypes, setLeaveTypes] = useState<LeaveTypeDto[]>([]);
  const [balances, setBalances] = useState<LeaveBalanceDto[]>([]);
  const [myRequests, setMyRequests] = useState<LeaveRequestDto[]>([]);
  const [teamRequests, setTeamRequests] = useState<LeaveRequestDto[]>([]);
  const [statusFilter, setStatusFilter] = useState<LeaveStatus | 'ALL'>('ALL');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const loadData = useCallback(async () => {
    const [types, bals, myReqs] = await Promise.all([
      leaveApi.getTypes(),
      leaveApi.getMyBalances(),
      leaveApi.getMyRequests(),
    ]);
    setLeaveTypes(types);
    setBalances(bals);
    setMyRequests(myReqs.content);

    if (hasPermission('TEAM_VIEW')) {
      try {
        const team = await leaveApi.getTeamRequests();
        setTeamRequests(team);
      } catch {
        setTeamRequests([]);
      }
    } else {
      setTeamRequests([]);
    }
  }, [hasPermission]);

  useEffect(() => {
    loadData();
  }, [loadData, user?.employeeId]);

  const filteredMyRequests = useMemo(
    () => (statusFilter === 'ALL' ? myRequests : myRequests.filter((r) => r.status === statusFilter)),
    [myRequests, statusFilter]
  );

  const handleReview = async (id: number, approved: boolean) => {
    try {
      await leaveApi.review(id, approved);
      toast.success(
        approved ? 'Leave approved atomically' : 'Leave rejected',
        approved
          ? 'Leave balance updated and ON_LEAVE attendance records inserted.'
          : 'The employee has been notified of the decision.'
      );
      await loadData();
    } catch (err) {
      toast.error('Review failed', extractApiError(err));
    }
  };

  const handleCancel = async (id: number) => {
    try {
      await leaveApi.cancel(id);
      toast.info('Leave cancelled', 'Your pending leave request was withdrawn.');
      await loadData();
    } catch (err) {
      toast.error('Cancel failed', extractApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Leave Entitlements & Requests
          </h2>
          <p className="text-xs text-slate-500">
            Balances sync atomically with approved leave & attendance calendars
          </p>
        </div>
        {hasPermission('LEAVE_APPLY') && (
          <button
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <CalendarPlus className="h-4 w-4" />
            Apply for Leave
          </button>
        )}
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {balances.map((b) => {
          const pct = b.allocatedDays > 0 ? Math.min(100, (Number(b.usedDays) / Number(b.allocatedDays)) * 100) : 0;
          return (
            <div
              key={b.balanceId}
              className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900/90"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-bold text-slate-900 dark:text-white">{b.leaveName}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    b.isPaid
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15 dark:bg-emerald-950/70 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {b.isPaid ? 'Paid Quota' : 'Unpaid'}
                </span>
              </div>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                  {b.isPaid ? b.remainingDays : b.usedDays}
                </span>
                <span className="text-xs text-slate-500">
                  {b.isPaid ? `of ${b.allocatedDays} days left` : 'days utilized'}
                </span>
              </div>

              {b.isPaid && (
                <div className="mt-3.5 space-y-1">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-500 transition-all duration-300"
                      style={{ width: `${100 - pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] tabular-nums text-slate-400">
                    <span>Used: {b.usedDays}d</span>
                    <span>Allocated: {b.allocatedDays}d</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Manager 1-Click Approval Queue */}
      {hasPermission('LEAVE_REVIEW_TEAM') && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900/90">
          <div className="border-b border-slate-200/80 px-5 py-3.5 dark:border-slate-800">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Direct Team Leave Approval Queue
            </h3>
            <p className="text-xs text-slate-500">
              Only direct reports under your reporting hierarchy appear here
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/90 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Leave Type</th>
                  <th className="px-4 py-3">Dates</th>
                  <th className="px-4 py-3">Days</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {teamRequests.map((lr) => (
                  <tr key={lr.leaveRequestId} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      {lr.employeeName} <span className="font-mono text-slate-400">({lr.employeeCode})</span>
                    </td>
                    <td className="px-4 py-3">{lr.leaveName}</td>
                    <td className="px-4 py-3 tabular-nums">
                      {formatDate(lr.startDate)} – {formatDate(lr.endDate)}
                    </td>
                    <td className="px-4 py-3 tabular-nums font-semibold">{lr.totalDays}d</td>
                    <td className="px-4 py-3 max-w-xs truncate">{lr.reason}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={lr.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {lr.status === 'PENDING' ? (
                        <div className="inline-flex gap-1.5">
                          <button
                            onClick={() => handleReview(lr.leaveRequestId, true)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                          >
                            <Check className="h-3 w-3" /> Approve
                          </button>
                          <button
                            onClick={() => handleReview(lr.leaveRequestId, false)}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
                          >
                            <X className="h-3 w-3" /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          {lr.reviewedByName ? `By ${lr.reviewedByName}` : 'Finalized'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {teamRequests.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-6 text-center text-slate-500">
                      No team leave requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* My Leave Requests with Filter Tabs */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-3.5 dark:border-slate-800">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">My Leave History</h3>
          <div className="flex gap-1 rounded-xl bg-slate-100 p-0.5 dark:bg-slate-800">
            {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  statusFilter === st
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/90 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
              <tr>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Dates</th>
                <th className="px-4 py-3">Days</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredMyRequests.map((lr) => (
                <tr key={lr.leaveRequestId}>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{lr.leaveName}</td>
                  <td className="px-4 py-3 tabular-nums">
                    {formatDate(lr.startDate)} – {formatDate(lr.endDate)}
                  </td>
                  <td className="px-4 py-3 tabular-nums font-semibold">{lr.totalDays}d</td>
                  <td className="px-4 py-3 max-w-md">{lr.reason}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={lr.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    {lr.status === 'PENDING' ? (
                      <button
                        onClick={() => handleCancel(lr.leaveRequestId)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                      >
                        Cancel
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400">
                        {lr.reviewedByName ? `Reviewed by ${lr.reviewedByName}` : '—'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredMyRequests.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No leave requests found in this category.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <LeaveApplyDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        leaveTypes={leaveTypes}
        balances={balances}
        onSubmitted={() => {
          toast.success('Leave request submitted', 'Sent to your direct manager for approval.');
          loadData();
        }}
      />
    </div>
  );
};
