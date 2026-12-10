import React, { useMemo, useState } from 'react';
import { AttendanceRecordDto, AttendanceStatus } from '../../types/hrms';
import { formatDate, formatMinutesToHours, formatTime } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';

interface AttendanceHeatmapProps {
  year: number;
  month: number;
  records: AttendanceRecordDto[];
}

const CELL_STYLES: Record<AttendanceStatus, string> = {
  PRESENT: 'bg-emerald-500/12 text-emerald-800 border-emerald-500/30 hover:border-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-300',
  LATE: 'bg-amber-500/12 text-amber-800 border-amber-500/30 hover:border-amber-500 dark:bg-amber-500/15 dark:text-amber-300',
  ON_LEAVE: 'bg-indigo-500/12 text-indigo-800 border-indigo-500/30 hover:border-indigo-500 dark:bg-indigo-500/15 dark:text-indigo-300',
  HALF_DAY: 'bg-sky-500/12 text-sky-800 border-sky-500/30 hover:border-sky-500 dark:bg-sky-500/15 dark:text-sky-300',
  ABSENT: 'bg-rose-500/12 text-rose-800 border-rose-500/30 hover:border-rose-500 dark:bg-rose-500/15 dark:text-rose-300',
};

export const AttendanceHeatmap: React.FC<AttendanceHeatmapProps> = ({ year, month, records }) => {
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecordDto | null>(null);

  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay();

  const { byDay, counts } = useMemo(() => {
    const map = new Map<number, AttendanceRecordDto>();
    let present = 0;
    let late = 0;
    let onLeave = 0;
    let otMins = 0;

    records.forEach((r) => {
      const d = new Date(r.attendanceDate + 'T00:00:00');
      if (d.getFullYear() === year && d.getMonth() + 1 === month) {
        map.set(d.getDate(), r);
        if (r.status === 'PRESENT') present++;
        if (r.status === 'LATE') late++;
        if (r.status === 'ON_LEAVE') onLeave++;
        otMins += r.overtimeMinutes || 0;
      }
    });

    return { byDay: map, counts: { present, late, onLeave, otMins } };
  }, [month, records, year]);

  const blanks = Array.from({ length: firstDayOfWeek }, (_, i) => i);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900/90">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Monthly Attendance Heatmap —{' '}
            {new Date(year, month - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click any marked day to inspect exact punch & overtime details
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tabular-nums">
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            {counts.present} Present
          </span>
          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
            {counts.late} Late
          </span>
          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
            {counts.onLeave} Leave
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            OT: {formatMinutesToHours(counts.otMins)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-2">
        {blanks.map((b) => (
          <div key={`b-${b}`} className="h-14 rounded-xl bg-slate-50/50 dark:bg-slate-950/40" />
        ))}
        {days.map((day) => {
          const rec = byDay.get(day);
          const dayOfWeek = new Date(year, month - 1, day).getDay();
          const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
          const isSelected = selectedRecord?.attendanceId === rec?.attendanceId && rec !== undefined;
          return (
            <button
              type="button"
              key={day}
              onClick={() => rec && setSelectedRecord(rec)}
              className={`flex h-14 flex-col justify-between rounded-xl border p-2 text-left transition ${
                rec
                  ? `${CELL_STYLES[rec.status]} cursor-pointer ${isSelected ? 'ring-2 ring-indigo-500' : ''}`
                  : isWeekend
                  ? 'cursor-default border-slate-100 bg-slate-50/70 text-slate-400 dark:border-slate-800/50 dark:bg-slate-950/60'
                  : 'cursor-default border-slate-200/70 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold tabular-nums">{day}</span>
                {rec && rec.overtimeMinutes > 0 && (
                  <span className="rounded bg-white/70 px-1 text-[9px] font-bold text-indigo-700 dark:bg-slate-950/60 dark:text-indigo-300">
                    +{rec.overtimeMinutes}m
                  </span>
                )}
              </div>
              <span className="truncate text-[10px] font-semibold">
                {rec ? rec.status.replace('_', ' ') : isWeekend ? 'Off' : '—'}
              </span>
            </button>
          );
        })}
      </div>

      {selectedRecord && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200/70 bg-indigo-50/50 px-4 py-2.5 text-xs dark:border-indigo-900/60 dark:bg-indigo-950/30">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-900 dark:text-white">
              {formatDate(selectedRecord.attendanceDate)}
            </span>
            <StatusBadge status={selectedRecord.status} />
          </div>
          <div className="flex items-center gap-4 tabular-nums text-slate-600 dark:text-slate-300">
            <span>In: <strong>{formatTime(selectedRecord.checkIn)}</strong></span>
            <span>Out: <strong>{formatTime(selectedRecord.checkOut)}</strong></span>
            <span>OT: <strong>{formatMinutesToHours(selectedRecord.overtimeMinutes)}</strong></span>
          </div>
        </div>
      )}
    </div>
  );
};
