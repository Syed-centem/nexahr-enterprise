import React, { useCallback, useEffect, useState } from 'react';
import { CalendarPlus, Check, X } from 'lucide-react';
import { extractApiError } from '../api/axiosClient';
import { leaveApi } from '../api/leaveApi';
import { StatusBadge } from '../components/common/StatusBadge';
import { LeaveApplyDrawer } from '../components/leave/LeaveApplyDrawer';
import { useAuth } from '../context/AuthContext';
import { LeaveBalanceDto, LeaveRequestDto, LeaveTypeDto } from '../types/hrms';
import { formatDate } from '../utils/formatters';

export const LeavePage: React.FC = () => {
  const { user, hasPermission } = useAuth();
  const [leaveTypes, setLeaveTypes] = useState<LeaveTypeDto[]>([]);
  const [balances, setBalances] = useState<LeaveBalanceDto[]>([]);
  const [myRequests, setMyRequests] = useState<LeaveRequestDto[]>([]);
  const [teamRequests, setTeamRequests] = useState<LeaveRequestDto[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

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

  const handleReview = async (id: number, approved: boolean) => {
    setFeedback(null);
    try {
      await leaveApi.review(id, approved);
      setFeedback({
        type: 'ok',
        text: approved
          ? 'Leave approved atomically: balance updated & ON_LEAVE attendance rows inserted.'
          : 'Leave request rejected.',
      });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'err', text: extractApiError(err) });
    }
  };

  const handleCancel = async (id: number) => {
    setFeedback(null);
    try {
      await leaveApi.cancel(id);
      setFeedback({ type: 'ok', text: 'Leave request cancelled.' });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'err', text: extractApiError(err) });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Leave Entitlements & Requests</h2>
          <p className="text-xs text-slate-500">Balances sync atomically with approved leave & attendance calendars</p>
        </div>
        {hasPermission('LEAVE_APPLY') && (
          <button
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <CalendarPlus className="h-4 w-4" />
            Apply for Leave
          </button>
        )}
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300'
              : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Balance Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {balances.map((b) => {
          const pct = b.allocatedDays > 0 ? Math.min(100, (Number(b.usedDays) / Number(b.allocatedDays)) * 100) : 0;
          return (
            <div
              key={b.balanceId}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900 dark:text-white">{b.leaveName}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    b.isPaid
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {b.isPaid ? 'Paid' : 'Unpaid'}
                </span>
              </div>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                  {b.isPaid ? b.remainingDays : b.usedDays}
                </span>
                <span className="text-xs text-slate-500">
                  {b.isPaid ? `of ${b.allocatedDays} days remaining` : 'days utilized this year'}
                </span>
              </div>

              {b.isPaid && (
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div className="h-full rounded-full bg-indigo-600" style={{ width: `${100 - pct}%` }} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Manager 1-Click Approval Queue */}
      {hasPermission('LEAVE_REVIEW_TEAM') && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Direct Team Leave Approval Queue
            </h3>
            <p className="text-xs text-slate-500">
              Only direct reports under your reporting hierarchy appear here
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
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
                  <tr key={lr.leaveRequestId}>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      {lr.employeeName} <span className="text-slate-400">({lr.employeeCode})</span>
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
                            className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                          >
                            <Check className="h-3 w-3" /> Approve
                          </button>
                          <button
                            onClick={() => handleReview(lr.leaveRequestId, false)}
                            className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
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

      {/* My Leave Requests */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">My Leave History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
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
              {myRequests.map((lr) => (
                <tr key={lr.leaveRequestId}>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{lr.leaveName}</td>
                  <td className="px-4 py-3 tabular-nums">
                    {formatDate(lr.startDate)} – {formatDate(lr.endDate)}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{lr.totalDays}d</td>
                  <td className="px-4 py-3 max-w-md">{lr.reason}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={lr.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    {lr.status === 'PENDING' ? (
                      <button
                        onClick={() => handleCancel(lr.leaveRequestId)}
                        className="rounded border border-slate-300 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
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
              {myRequests.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                    No leave requests submitted yet.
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
        onSubmitted={loadData}
      />
    </div>
  );
};
