import React, { useEffect, useState } from 'react';
import { Clock, LogIn, LogOut, Sparkles } from 'lucide-react';
import { attendanceApi } from '../../api/attendanceApi';
import { extractApiError } from '../../api/axiosClient';
import { TodayAttendanceStatusDto } from '../../types/hrms';
import { formatMinutesToHours, formatTime } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';

interface ShiftClockWidgetProps {
  onUpdated?: () => void;
}

export const ShiftClockWidget: React.FC<ShiftClockWidgetProps> = ({ onUpdated }) => {
  const [now, setNow] = useState(() => new Date());
  const [today, setToday] = useState<TodayAttendanceStatusDto | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadToday = async () => {
    try {
      const data = await attendanceApi.getToday();
      setToday(data);
    } catch {
      // silent
    }
  };

  useEffect(() => {
    loadToday();
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCheckIn = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const rec = await attendanceApi.checkIn();
      setFeedback({ type: 'ok', text: `Checked in (${rec.status})` });
      await loadToday();
      onUpdated?.();
    } catch (err) {
      setFeedback({ type: 'err', text: extractApiError(err) });
    } finally {
      setBusy(false);
    }
  };

  const handleCheckOut = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const rec = await attendanceApi.checkOut();
      setFeedback({
        type: 'ok',
        text: `Checked out • Overtime: ${formatMinutesToHours(rec.overtimeMinutes)}`,
      });
      await loadToday();
      onUpdated?.();
    } catch (err) {
      setFeedback({ type: 'err', text: extractApiError(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 p-5 text-white shadow-sm dark:border-slate-800">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-indigo-200">
            <Clock className="h-3.5 w-3.5" />
            Live Shift Clock
          </div>
          <div className="mt-1.5 text-3xl font-bold tracking-tight tabular-nums">
            {now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
          </div>
          <div className="mt-0.5 text-xs text-indigo-100/80">
            {now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
          </div>
        </div>
        {today?.record && <StatusBadge status={today.record.status} className="!bg-white/15 !text-white !ring-white/25" />}
      </div>

      {today?.shift && (
        <div className="mt-4 flex items-center justify-between rounded-lg bg-white/10 px-3 py-2 text-xs backdrop-blur-sm">
          <span className="font-medium text-indigo-100">{today.shift.shiftName}</span>
          <span className="tabular-nums text-white/90">
            {today.shift.startTime.slice(0, 5)} – {today.shift.endTime.slice(0, 5)} (Grace {today.shift.graceMinutes}m)
          </span>
        </div>
      )}

      {today?.record && (
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-lg bg-white/10 p-2">
            <div className="text-[10px] uppercase text-indigo-200">Check In</div>
            <div className="mt-0.5 font-semibold tabular-nums">{formatTime(today.record.checkIn)}</div>
          </div>
          <div className="rounded-lg bg-white/10 p-2">
            <div className="text-[10px] uppercase text-indigo-200">Check Out</div>
            <div className="mt-0.5 font-semibold tabular-nums">{formatTime(today.record.checkOut)}</div>
          </div>
          <div className="rounded-lg bg-white/10 p-2">
            <div className="text-[10px] uppercase text-indigo-200">Overtime</div>
            <div className="mt-0.5 font-semibold tabular-nums">
              {formatMinutesToHours(today.record.overtimeMinutes)}
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 flex gap-2">
        {!today?.checkedIn && (
          <button
            disabled={busy}
            onClick={handleCheckIn}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-indigo-700 shadow transition hover:bg-indigo-50 disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {busy ? 'Recording...' : '1-Click Check In'}
          </button>
        )}
        {today?.checkedIn && !today?.checkedOut && (
          <button
            disabled={busy}
            onClick={handleCheckOut}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-400 px-4 py-2.5 text-xs font-semibold text-slate-950 shadow transition hover:bg-emerald-300 disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" />
            {busy ? 'Computing OT...' : '1-Click Check Out'}
          </button>
        )}
        {today?.checkedIn && today?.checkedOut && (
          <div className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-white/15 px-4 py-2.5 text-xs font-medium text-emerald-200">
            <Sparkles className="h-4 w-4" />
            Shift Completed for Today
          </div>
        )}
      </div>

      {feedback && (
        <div
          className={`mt-3 rounded-lg px-3 py-2 text-xs font-medium ${
            feedback.type === 'ok' ? 'bg-emerald-500/20 text-emerald-100' : 'bg-rose-500/25 text-rose-100'
          }`}
        >
          {feedback.text}
        </div>
      )}
    </div>
  );
};
