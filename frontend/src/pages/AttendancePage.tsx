import React, { useCallback, useEffect, useState } from 'react';
import { Check, Clock4, Plus, X } from 'lucide-react';
import { attendanceApi } from '../api/attendanceApi';
import { extractApiError } from '../api/axiosClient';
import { AttendanceHeatmap } from '../components/attendance/AttendanceHeatmap';
import { ShiftClockWidget } from '../components/attendance/ShiftClockWidget';
import { StatusBadge } from '../components/common/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { AttendanceRecordDto, TimesheetDto } from '../types/hrms';
import { formatDate, formatMinutesToHours, formatTime } from '../utils/formatters';

export const AttendancePage: React.FC = () => {
  const { user, hasPermission } = useAuth();
  const [myRecords, setMyRecords] = useState<AttendanceRecordDto[]>([]);
  const [myTimesheets, setMyTimesheets] = useState<TimesheetDto[]>([]);
  const [teamTimesheets, setTeamTimesheets] = useState<TimesheetDto[]>([]);

  const [workDate, setWorkDate] = useState(new Date().toISOString().slice(0, 10));
  const [hoursWorked, setHoursWorked] = useState('8.0');
  const [taskDescription, setTaskDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const now = new Date();
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth() + 1);

  const loadData = useCallback(async () => {
    const [att, ts] = await Promise.all([
      attendanceApi.getMyAttendance(),
      attendanceApi.getMyTimesheets(),
    ]);
    setMyRecords(att);
    setMyTimesheets(ts);

    if (hasPermission('TEAM_VIEW')) {
      try {
        const team = await attendanceApi.getTeamTimesheets();
        setTeamTimesheets(team);
      } catch {
        setTeamTimesheets([]);
      }
    } else {
      setTeamTimesheets([]);
    }
  }, [hasPermission]);

  useEffect(() => {
    loadData();
  }, [loadData, user?.employeeId]);

  const handleSubmitTimesheet = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      await attendanceApi.submitTimesheet({
        workDate,
        hoursWorked: Number(hoursWorked),
        taskDescription,
      });
      setTaskDescription('');
      await loadData();
    } catch (err) {
      setFeedback(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewTimesheet = async (id: number, approved: boolean) => {
    setFeedback(null);
    try {
      await attendanceApi.reviewTimesheet(id, approved);
      await loadData();
    } catch (err) {
      setFeedback(extractApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
          {feedback}
        </div>
      )}

      {/* Shift Clock + Calendar Heatmap */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4">
          <ShiftClockWidget onUpdated={loadData} />
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-900">
            <span className="font-medium text-slate-600 dark:text-slate-300">Calendar Month:</span>
            <div className="flex items-center gap-2">
              <select
                value={calMonth}
                onChange={(e) => setCalMonth(Number(e.target.value))}
                className="rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-800"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    {new Date(2026, m - 1, 1).toLocaleDateString('en-IN', { month: 'short' })}
                  </option>
                ))}
              </select>
              <input
                type="number"
                value={calYear}
                onChange={(e) => setCalYear(Number(e.target.value))}
                className="w-20 rounded border border-slate-300 bg-white px-2 py-1 tabular-nums dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <AttendanceHeatmap year={calYear} month={calMonth} records={myRecords} />
        </div>
      </div>

      {/* Timesheet Logger + My Timesheets */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSubmitTimesheet}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center gap-2">
            <Clock4 className="h-4 w-4 text-indigo-600" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Log Daily Timesheet</h3>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Work Date</label>
            <input
              type="date"
              required
              value={workDate}
              onChange={(e) => setWorkDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Hours Worked</label>
            <input
              type="number"
              step="0.25"
              min="0.25"
              max="24"
              required
              value={hoursWorked}
              onChange={(e) => setHoursWorked(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs tabular-nums dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Task Summary</label>
            <textarea
              required
              rows={3}
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
              placeholder="Describe sprint deliverables or engineering tasks..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <Plus className="h-3.5 w-3.5" />
            {submitting ? 'Submitting...' : 'Submit Timesheet'}
          </button>
        </form>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">My Timesheets & Attendance Log</h3>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {myTimesheets.map((ts) => (
              <div key={ts.timesheetId} className="flex items-start justify-between gap-4 px-5 py-3.5 text-xs">
                <div>
                  <div className="font-medium text-slate-900 dark:text-white">{ts.taskDescription}</div>
                  <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
                    {formatDate(ts.workDate)} • {ts.hoursWorked} hrs
                    {ts.reviewedByName && ` • Reviewed by ${ts.reviewedByName}`}
                  </div>
                </div>
                <StatusBadge status={ts.status} />
              </div>
            ))}
            {myTimesheets.length === 0 && (
              <div className="p-6 text-center text-xs text-slate-500">No timesheets submitted yet.</div>
            )}
          </div>
        </div>
      </div>

      {/* Manager Team Timesheet Approval Queue */}
      {hasPermission('LEAVE_REVIEW_TEAM') && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Direct Team Timesheet Approvals
            </h3>
            <p className="text-xs text-slate-500">Enforced by direct-manager authorization</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Work Date</th>
                  <th className="px-4 py-3">Task Description</th>
                  <th className="px-4 py-3">Hours</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {teamTimesheets.map((ts) => (
                  <tr key={ts.timesheetId}>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      {ts.employeeName} <span className="text-slate-400">({ts.employeeCode})</span>
                    </td>
                    <td className="px-4 py-3 tabular-nums">{formatDate(ts.workDate)}</td>
                    <td className="px-4 py-3 max-w-md">{ts.taskDescription}</td>
                    <td className="px-4 py-3 tabular-nums font-medium">{ts.hoursWorked}h</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={ts.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {ts.status === 'SUBMITTED' ? (
                        <div className="inline-flex gap-1.5">
                          <button
                            onClick={() => handleReviewTimesheet(ts.timesheetId, true)}
                            className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                          >
                            <Check className="h-3 w-3" /> Approve
                          </button>
                          <button
                            onClick={() => handleReviewTimesheet(ts.timesheetId, false)}
                            className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
                          >
                            <X className="h-3 w-3" /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">Reviewed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent Raw Attendance Records */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">My Detailed Punch History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
              <tr>
                <th className="px-4 py-2.5">Date</th>
                <th className="px-4 py-2.5">Check In</th>
                <th className="px-4 py-2.5">Check Out</th>
                <th className="px-4 py-2.5">Overtime</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {myRecords.map((r) => (
                <tr key={r.attendanceId}>
                  <td className="px-4 py-2.5 font-medium tabular-nums">{formatDate(r.attendanceDate)}</td>
                  <td className="px-4 py-2.5 tabular-nums">{formatTime(r.checkIn)}</td>
                  <td className="px-4 py-2.5 tabular-nums">{formatTime(r.checkOut)}</td>
                  <td className="px-4 py-2.5 tabular-nums">{formatMinutesToHours(r.overtimeMinutes)}</td>
                  <td className="px-4 py-2.5"><StatusBadge status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
