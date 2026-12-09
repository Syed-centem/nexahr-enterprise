import React from 'react';
import { AttendanceRecordDto, AttendanceStatus } from '../../types/hrms';

interface AttendanceHeatmapProps {
  year: number;
  month: number; // 1-12
  records: AttendanceRecordDto[];
}

const CELL_STYLES: Record<AttendanceStatus, string> = {
  PRESENT: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300',
  LATE: 'bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300',
  ON_LEAVE: 'bg-indigo-500/15 text-indigo-700 border-indigo-500/30 dark:text-indigo-300',
  HALF_DAY: 'bg-sky-500/15 text-sky-700 border-sky-500/30 dark:text-sky-300',
  ABSENT: 'bg-rose-500/15 text-rose-700 border-rose-500/30 dark:text-rose-300',
};

export const AttendanceHeatmap: React.FC<AttendanceHeatmapProps> = ({ year, month, records }) => {
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay(); // 0=Sun

  const byDay = new Map<number, AttendanceRecordDto>();
  records.forEach((r) => {
    const d = new Date(r.attendanceDate + 'T00:00:00');
    if (d.getFullYear() === year && d.getMonth() + 1 === month) {
      byDay.set(d.getDate(), r);
    }
  });

  const blanks = Array.from({ length: firstDayOfWeek }, (_, i) => i);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Monthly Attendance Heatmap ({new Date(year, month - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })})
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Visual status breakdown across calendar days</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-emerald-500" />Present</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-amber-500" />Late</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-indigo-500" />On Leave</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-rose-500" />Absent</span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-semibold uppercase text-slate-400">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-2">
        {blanks.map((b) => (
          <div key={`b-${b}`} className="h-14 rounded-lg bg-slate-50/50 dark:bg-slate-950/40" />
        ))}
        {days.map((day) => {
          const rec = byDay.get(day);
          const dayOfWeek = new Date(year, month - 1, day).getDay();
          const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
          return (
            <div
              key={day}
              title={rec ? `${rec.attendanceDate}: ${rec.status} (OT: ${rec.overtimeMinutes}m)` : `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`}
              className={`flex h-14 flex-col justify-between rounded-lg border p-1.5 text-left transition ${
                rec
                  ? CELL_STYLES[rec.status]
                  : isWeekend
                  ? 'border-slate-100 bg-slate-50 text-slate-400 dark:border-slate-800/60 dark:bg-slate-950/60'
                  : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'
              }`}
            >
              <span className="text-[11px] font-semibold tabular-nums">{day}</span>
              <span className="truncate text-[10px] font-medium">
                {rec ? rec.status.replace('_', ' ') : isWeekend ? 'Weekend' : '—'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
