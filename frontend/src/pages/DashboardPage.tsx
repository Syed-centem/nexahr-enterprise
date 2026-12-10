import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CalendarCheck2,
  CheckSquare,
  IndianRupee,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { payrollApi } from '../api/payrollApi';
import { ShiftClockWidget } from '../components/attendance/ShiftClockWidget';
import { KpiCard } from '../components/common/KpiCard';
import { NavTab } from '../components/layout/Sidebar';
import { useAuth } from '../context/AuthContext';
import { DashboardSummaryDto } from '../types/hrms';
import { formatINR } from '../utils/formatters';

const CHART_COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EC4899', '#06B6D4'];

interface DashboardPageProps {
  onNavigate?: (tab: NavTab) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [summary, setSummary] = useState<DashboardSummaryDto | null>(null);
  const [loading, setLoading] = useState(true);

  const loadSummary = async () => {
    try {
      const data = await payrollApi.getDashboardSummary();
      setSummary(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, [user?.employeeId]);

  const greeting = useMemo(() => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  if (loading && !summary) {
    return (
      <div className="space-y-6">
        <div className="h-28 animate-pulse rounded-2xl bg-slate-200/80 dark:bg-slate-800/70" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200/80 dark:bg-slate-800/70" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Executive Command Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-card bg-dot-grid dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-600/15 dark:bg-indigo-950/80 dark:text-indigo-300">
              <Sparkles className="h-3 w-3" />
              {user?.roles[0]} Workspace • {user?.permissions.length} Active DB Authorities
            </div>
            <h2 className="mt-2 font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              {greeting}, {user?.firstName}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {user?.designationName} • {user?.departmentName} • {user?.locationName}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onNavigate && (
              <>
                <button
                  onClick={() => onNavigate('leaves')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Apply Leave <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => onNavigate('payroll')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                >
                  View Payslips <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-200/70 pt-3.5 dark:border-slate-800">
          <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            Permissions:
          </span>
          {user?.permissions.slice(0, 6).map((p) => (
            <span
              key={p}
              className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              {p}
            </span>
          ))}
          {(user?.permissions.length ?? 0) > 6 && (
            <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
              +{(user?.permissions.length ?? 0) - 6} more
            </span>
          )}
        </div>
      </div>

      {/* KPI Bento Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Attendance Rate"
          value={`${summary?.attendanceRatePercent ?? 0}%`}
          trend="On-Time"
          subtitle="Org 45-day rolling"
          icon={CalendarCheck2}
          accent="emerald"
        />
        <KpiCard
          title="Leave Balance Left"
          value={`${summary?.leaveBalanceRemaining ?? 0} days`}
          subtitle="Paid annual entitlement"
          icon={CheckSquare}
          accent="indigo"
        />
        <KpiCard
          title="Pending Team Approvals"
          value={summary?.pendingTeamApprovals ?? 0}
          subtitle="Leaves & timesheets"
          icon={Users}
          accent="amber"
        />
        <KpiCard
          title="Monthly Payroll Outflow"
          value={formatINR(summary?.monthlyPayrollOutflow ?? 0)}
          subtitle={`Cycle: ${summary?.latestPayrollMonth ?? 'N/A'}`}
          icon={IndianRupee}
          accent="rose"
        />
      </div>

      {/* Shift Clock + Department Headcount Donut */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ShiftClockWidget onUpdated={loadSummary} />

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card lg:col-span-2 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Department Headcount Distribution
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Active workforce: {summary?.totalActiveEmployees ?? 0} employees across departments
              </p>
            </div>
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
              {summary?.departmentHeadcounts.length ?? 0} Departments
            </span>
          </div>
          <div className="relative h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={summary?.departmentHeadcounts ?? []}
                  dataKey="count"
                  nameKey="departmentName"
                  cx="50%"
                  cy="50%"
                  innerRadius={64}
                  outerRadius={96}
                  paddingAngle={4}
                  strokeWidth={0}
                >
                  {(summary?.departmentHeadcounts ?? []).map((_, index) => (
                    <Cell key={`dept-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Attendance & Overtime + Payroll Cost Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900/90">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Attendance & Overtime Trend
          </h3>
          <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
            Daily Present vs Late vs On-Leave counts
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary?.attendanceSeries ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="presentCount" name="Present" fill="#10B981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="lateCount" name="Late" fill="#F59E0B" radius={[6, 6, 0, 0]} />
                <Bar dataKey="onLeaveCount" name="On Leave" fill="#6366F1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900/90">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Payroll Cost Breakdown ({summary?.latestPayrollMonth})
          </h3>
          <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
            Aggregate earnings and statutory components (₹)
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary?.payrollBreakdown ?? []} layout="vertical">
                <defs>
                  <linearGradient id="payrollGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#4F46E5" />
                    <stop offset="100%" stopColor="#7C3AED" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis
                  dataKey="category"
                  type="category"
                  width={112}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(val: number) => formatINR(val)}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="amount" name="Amount (₹)" fill="url(#payrollGrad)" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
