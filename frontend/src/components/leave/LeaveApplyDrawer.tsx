import React, { useMemo, useState } from 'react';
import { CalendarPlus, X } from 'lucide-react';
import { extractApiError } from '../../api/axiosClient';
import { leaveApi } from '../../api/leaveApi';
import { LeaveBalanceDto, LeaveTypeDto } from '../../types/hrms';

interface LeaveApplyDrawerProps {
  open: boolean;
  onClose: () => void;
  leaveTypes: LeaveTypeDto[];
  balances: LeaveBalanceDto[];
  onSubmitted: () => void;
}

export const LeaveApplyDrawer: React.FC<LeaveApplyDrawerProps> = ({
  open,
  onClose,
  leaveTypes,
  balances,
  onSubmitted,
}) => {
  const [leaveTypeId, setLeaveTypeId] = useState<number>(leaveTypes[0]?.leaveTypeId || 1);
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));
  const [halfDay, setHalfDay] = useState(false);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedBalance = useMemo(
    () => balances.find((b) => b.leaveTypeId === leaveTypeId),
    [balances, leaveTypeId]
  );

  const estimatedDays = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const s = new Date(startDate + 'T00:00:00').getTime();
    const e = new Date(endDate + 'T00:00:00').getTime();
    if (e < s) return 0;
    const days = Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1;
    if (days === 1 && halfDay) return 0.5;
    return days;
  }, [startDate, endDate, halfDay]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await leaveApi.apply({
        leaveTypeId,
        startDate,
        endDate,
        halfDay,
        reason,
      });
      setReason('');
      onSubmitted();
      onClose();
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <CalendarPlus className="h-5 w-5 text-indigo-600" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Apply for Leave</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col justify-between p-6">
          <div className="space-y-4">
            {error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Leave Type</label>
              <select
                value={leaveTypeId}
                onChange={(e) => setLeaveTypeId(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                {leaveTypes.map((lt) => (
                  <option key={lt.leaveTypeId} value={lt.leaveTypeId}>
                    {lt.leaveName} ({lt.isPaid ? 'Paid' : 'Unpaid'})
                  </option>
                ))}
              </select>
            </div>

            {selectedBalance && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-xs dark:border-indigo-900/60 dark:bg-indigo-950/40">
                <div className="flex items-center justify-between font-medium text-indigo-900 dark:text-indigo-200">
                  <span>Live Balance Preview</span>
                  <span className="tabular-nums">
                    {selectedBalance.isPaid
                      ? `${selectedBalance.remainingDays} days available`
                      : 'Unpaid (deducted in payroll)'}
                  </span>
                </div>
                {selectedBalance.isPaid && estimatedDays > 0 && (
                  <div className="mt-1.5 text-[11px] text-indigo-700 dark:text-indigo-300">
                    After approval:{' '}
                    <strong className="tabular-nums">
                      {Math.max(0, Number(selectedBalance.remainingDays) - estimatedDays)} days
                    </strong>{' '}
                    remaining (Requesting {estimatedDays} day{estimatedDays > 1 ? 's' : ''})
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Start Date</label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">End Date</label>
                <input
                  type="date"
                  required
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            </div>

            {startDate === endDate && (
              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={halfDay}
                  onChange={(e) => setHalfDay(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600"
                />
                Request half-day (0.50 days)
              </label>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Reason</label>
              <textarea
                required
                rows={4}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Provide context for your manager..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || estimatedDays <= 0}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : `Submit Request (${estimatedDays}d)`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
