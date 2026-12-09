import React, { useEffect, useState } from 'react';
import { CalendarCheck2, CheckSquare, IndianRupee, Users } from 'lucide-react';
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
import { useAuth } from '../context/AuthContext';
import { DashboardSummaryDto } from '../types/hrms';
import { formatINR } from '../utils/formatters';

const CHART_COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EC4899', '#06B6D4'];

export const DashboardPage: React.FC = () => {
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

  if (loading && !summary) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Welcome back, {user?.firstName}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {user?.designationName} • {user?.departmentName} • {user?.locationName}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {user?.permissions.slice(0, 5).map((p) => (
            <span
              key={p}
              className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              {p}
            </span>
          ))}
          {(user?.permissions.length ?? 0) > 5 && (
            <span className="rounded-md bg-indigo-50 px-2 py-1 text-[10px] font-semibold text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
              +{(user?.permissions.length ?? 0) - 5} more
            </span>
          )}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Attendance Rate"
          value={`${summary?.attendanceRatePercent ?? 0}%`}
          trend="On-Time"
          subtitle="Org recent 45d"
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

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Department Headcount Distribution
              </h3>
              <p className="text-xs text-slate-500">
                Active workforce: {summary?.totalActiveEmployees ?? 0} employees across departments
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={summary?.departmentHeadcounts ?? []}
                  dataKey="count"
                  nameKey="departmentName"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={92}
                  paddingAngle={4}
                >
                  {(summary?.departmentHeadcounts ?? []).map((_, index) => (
                    <Cell key={`dept-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Attendance & Overtime + Payroll Cost Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Attendance & Overtime Trend
          </h3>
          <p className="mb-4 text-xs text-slate-500">Daily Present vs Late vs Overtime minutes</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary?.attendanceSeries ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="presentCount" name="Present" fill="#10B981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="lateCount" name="Late" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="onLeaveCount" name="On Leave" fill="#6366F1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Payroll Cost Breakdown ({summary?.latestPayrollMonth})
          </h3>
          <p className="mb-4 text-xs text-slate-500">Aggregate earnings and statutory components (₹)</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary?.payrollBreakdown ?? []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="category" type="category" width={110} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val: number) => formatINR(val)} />
                <Bar dataKey="amount" name="Amount (₹)" fill="#4F46E5" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
