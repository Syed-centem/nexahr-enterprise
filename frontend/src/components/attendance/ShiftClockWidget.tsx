import React, { useEffect, useMemo, useState } from 'react';
import { Clock, LogIn, LogOut, Sparkles } from 'lucide-react';
import { attendanceApi } from '../../api/attendanceApi';
import { extractApiError } from '../../api/axiosClient';
import { useToast } from '../../context/ToastContext';
import { TodayAttendanceStatusDto } from '../../types/hrms';
import { formatMinutesToHours, formatTime } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';

interface ShiftClockWidgetProps {
  onUpdated?: () => void;
}

export const ShiftClockWidget: React.FC<ShiftClockWidgetProps> = ({ onUpdated }) => {
  const toast = useToast();
  const [now, setNow] = useState(() => new Date());
  const [today, setToday] = useState<TodayAttendanceStatusDto | null>(null);
  const [busy, setBusy] = useState(false);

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

  const shiftProgress = useMemo(() => {
    if (!today?.shift) return 0;
    const [sh, sm] = today.shift.startTime.split(':').map(Number);
    const [eh, em] = today.shift.endTime.split(':').map(Number);
    const startMins = sh * 60 + sm;
    let endMins = eh * 60 + em;
    if (endMins <= startMins) endMins += 24 * 60;
    const nowMins = now.getHours() * 60 + now.getMinutes();
    const adjNow = nowMins < startMins && endMins > 24 * 60 ? nowMins + 24 * 60 : nowMins;
    const pct = ((adjNow - startMins) / (endMins - startMins)) * 100;
    return Math.max(0, Math.min(100, Math.round(pct)));
  }, [now, today]);

  const handleCheckIn = async () => {
    setBusy(true);
    try {
      const rec = await attendanceApi.checkIn();
      toast.success(`Checked in (${rec.status})`, `Shift punch recorded at ${formatTime(rec.checkIn)}`);
      await loadToday();
      onUpdated?.();
    } catch (err) {
      toast.error('Check-in blocked', extractApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleCheckOut = async () => {
    setBusy(true);
    try {
      const rec = await attendanceApi.checkOut();
      toast.success(
        'Shift completed',
        `Checked out • Overtime: ${formatMinutesToHours(rec.overtimeMinutes)}`
      );
      await loadToday();
      onUpdated?.();
    } catch (err) {
      toast.error('Check-out failed', extractApiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-[#1E1B4B] via-[#312E81] to-[#0F172A] p-5 text-white shadow-elevated">
      {/* Decorative glow */}
      <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-indigo-400/20 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-violet-500/20 blur-2xl" />

      <div className="relative flex items-start justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-100 ring-1 ring-white/15">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Live Shift Clock
          </div>
          <div className="mt-2.5 font-display text-3xl font-bold tracking-tight tabular-nums">
            {now.toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              hour12: true,
            })}
          </div>
          <div className="mt-0.5 text-xs text-indigo-200/80">
            {now.toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </div>
        </div>
        {today?.record && (
          <StatusBadge status={today.record.status} className="!bg-white/15 !text-white !ring-white/25" />
        )}
      </div>

      {today?.shift && (
        <div className="relative mt-4 rounded-xl bg-white/10 p-3 backdrop-blur-md ring-1 ring-white/10">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-white">
              <Clock className="h-3.5 w-3.5 text-indigo-300" />
              {today.shift.shiftName}
            </span>
            <span className="tabular-nums text-indigo-100">
              {today.shift.startTime.slice(0, 5)} – {today.shift.endTime.slice(0, 5)} ({today.shift.graceMinutes}m grace)
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-indigo-300 transition-all duration-500"
              style={{ width: `${shiftProgress}%` }}
            />
          </div>
        </div>
      )}

      {today?.record && (
        <div className="relative mt-3 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-xl bg-white/10 p-2 ring-1 ring-white/10">
            <div className="text-[10px] uppercase tracking-wider text-indigo-200">Check In</div>
            <div className="mt-0.5 font-semibold tabular-nums">{formatTime(today.record.checkIn)}</div>
          </div>
          <div className="rounded-xl bg-white/10 p-2 ring-1 ring-white/10">
            <div className="text-[10px] uppercase tracking-wider text-indigo-200">Check Out</div>
            <div className="mt-0.5 font-semibold tabular-nums">{formatTime(today.record.checkOut)}</div>
          </div>
          <div className="rounded-xl bg-white/10 p-2 ring-1 ring-white/10">
            <div className="text-[10px] uppercase tracking-wider text-indigo-200">Overtime</div>
            <div className="mt-0.5 font-semibold tabular-nums text-emerald-300">
              {formatMinutesToHours(today.record.overtimeMinutes)}
            </div>
          </div>
        </div>
      )}

      <div className="relative mt-4 flex gap-2">
        {!today?.checkedIn && (
          <button
            disabled={busy}
            onClick={handleCheckIn}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-indigo-900 shadow-lg transition hover:bg-indigo-50 disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {busy ? 'Recording Punch...' : '1-Click Check In'}
          </button>
        )}
        {today?.checkedIn && !today?.checkedOut && (
          <button
            disabled={busy}
            onClick={handleCheckOut}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-lg transition hover:bg-emerald-300 disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" />
            {busy ? 'Computing OT...' : '1-Click Check Out'}
          </button>
        )}
        {today?.checkedIn && today?.checkedOut && (
          <div className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500/20 px-4 py-2.5 text-xs font-semibold text-emerald-200 ring-1 ring-emerald-400/30">
            <Sparkles className="h-4 w-4" />
            Shift Completed for Today
          </div>
        )}
      </div>
    </div>
  );
};
