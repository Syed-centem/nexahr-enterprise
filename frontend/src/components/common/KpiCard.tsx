import React from 'react';
import { LucideIcon, TrendingUp } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: string;
  icon: LucideIcon;
  accent?: 'indigo' | 'emerald' | 'amber' | 'rose';
}

const ACCENT_CLASSES = {
  indigo: 'bg-gradient-to-br from-indigo-500/15 to-violet-500/15 text-indigo-600 ring-1 ring-indigo-500/20 dark:text-indigo-400',
  emerald: 'bg-gradient-to-br from-emerald-500/15 to-teal-500/15 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400',
  amber: 'bg-gradient-to-br from-amber-500/15 to-orange-500/15 text-amber-600 ring-1 ring-amber-500/20 dark:text-amber-400',
  rose: 'bg-gradient-to-br from-rose-500/15 to-pink-500/15 text-rose-600 ring-1 ring-rose-500/20 dark:text-rose-400',
};

const TOP_BAR_CLASSES = {
  indigo: 'from-indigo-500 to-violet-500',
  emerald: 'from-emerald-500 to-teal-500',
  amber: 'from-amber-500 to-orange-500',
  rose: 'from-rose-500 to-pink-500',
};

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  subtitle,
  trend,
  icon: Icon,
  accent = 'indigo',
}) => {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-elevated dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-slate-700">
      <div className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r opacity-75 ${TOP_BAR_CLASSES[accent]}`} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{title}</p>
          <p className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
            {value}
          </p>
        </div>
        <div className={`rounded-xl p-2.5 transition-transform duration-200 group-hover:scale-105 ${ACCENT_CLASSES[accent]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {(subtitle || trend) && (
        <div className="mt-3.5 flex items-center gap-2 text-xs">
          {trend && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-600/15 dark:bg-emerald-950/70 dark:text-emerald-300">
              <TrendingUp className="h-3 w-3" />
              {trend}
            </span>
          )}
          {subtitle && <span className="truncate text-slate-500 dark:text-slate-400">{subtitle}</span>}
        </div>
      )}
    </div>
  );
};
