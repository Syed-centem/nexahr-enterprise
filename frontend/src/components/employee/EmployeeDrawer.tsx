import React, { useEffect, useState } from 'react';
import { Briefcase, Calendar, Clock, IndianRupee, Mail, MapPin, Phone, UserCheck, X } from 'lucide-react';
import { attendanceApi } from '../../api/attendanceApi';
import { leaveApi } from '../../api/leaveApi';
import { payrollApi } from '../../api/payrollApi';
import { useAuth } from '../../context/AuthContext';
import { AttendanceRecordDto, EmployeeDto, EmployeeSalaryDto, LeaveBalanceDto } from '../../types/hrms';
import { formatDate, formatINR, getInitials } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';

interface EmployeeDrawerProps {
  employee: EmployeeDto | null;
  onClose: () => void;
  onEdit?: (employee: EmployeeDto) => void;
}

export const EmployeeDrawer: React.FC<EmployeeDrawerProps> = ({ employee, onClose, onEdit }) => {
  const { user, hasPermission } = useAuth();
  const [tab, setTab] = useState<'overview' | 'time' | 'comp'>('overview');
  const [balances, setBalances] = useState<LeaveBalanceDto[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecordDto[]>([]);
  const [salary, setSalary] = useState<EmployeeSalaryDto | null>(null);

  useEffect(() => {
    if (!employee) return;
    setTab('overview');
    let cancelled = false;

    const canViewDetails =
      employee.employeeId === user?.employeeId ||
      hasPermission('TEAM_VIEW') ||
      hasPermission('EMPLOYEE_UPDATE') ||
      hasPermission('SALARY_MANAGE') ||
      hasPermission('ROLE_MANAGE');

    if (canViewDetails) {
      if (employee.employeeId === user?.employeeId) {
        leaveApi.getMyBalances().then((d) => !cancelled && setBalances(d)).catch(() => {});
        attendanceApi.getMyAttendance().then((d) => !cancelled && setAttendance(d.slice(0, 8))).catch(() => {});
      } else {
        leaveApi.getEmployeeBalances(employee.employeeId).then((d) => !cancelled && setBalances(d)).catch(() => {});
        attendanceApi
          .listAll({ employeeId: employee.employeeId, page: 0, size: 8 })
          .then((d) => !cancelled && setAttendance(d.content))
          .catch(() => {});
      }
    }

    if (hasPermission('SALARY_MANAGE') || employee.employeeId === user?.employeeId) {
      const fetchSal =
        employee.employeeId === user?.employeeId
          ? payrollApi.getMySalary()
          : payrollApi.getEmployeeSalary(employee.employeeId);
      fetchSal.then((d) => !cancelled && setSalary(d)).catch(() => setSalary(null));
    } else {
      setSalary(null);
    }

    return () => {
      cancelled = true;
    };
  }, [employee, user, hasPermission]);

  if (!employee) return null;

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-sm">
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-elevated animate-slide-in-right dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Gradient Header Cover */}
        <div className="relative bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 px-6 pb-5 pt-6 text-white">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 rounded-lg bg-white/10 p-1.5 text-white/80 hover:bg-white/20 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 font-display text-lg font-bold text-white ring-2 ring-white/25">
              {getInitials(employee.fullName)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-lg font-bold">{employee.fullName}</h3>
                <StatusBadge status={employee.status} className="!bg-white/15 !text-white !ring-white/25" />
              </div>
              <p className="mt-0.5 text-xs text-indigo-100">
                {employee.employeeCode} • {employee.designationName}
              </p>
            </div>
          </div>

          <div className="mt-5 flex gap-1 rounded-xl bg-black/20 p-1 text-xs">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'time', label: 'Leave & Attendance' },
              { id: 'comp', label: 'Compensation', hidden: !salary },
            ]
              .filter((t) => !t.hidden)
              .map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id as 'overview' | 'time' | 'comp')}
                  className={`flex-1 rounded-lg px-3 py-1.5 font-medium transition ${
                    tab === t.id ? 'bg-white text-indigo-900 shadow-sm' : 'text-indigo-100 hover:bg-white/10'
                  }`}
                >
                  {t.label}
                </button>
              ))}
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {tab === 'overview' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                { icon: Mail, label: 'Corporate Email', value: employee.email || '—' },
                { icon: Phone, label: 'Phone', value: employee.phone },
                { icon: Briefcase, label: 'Department', value: employee.departmentName },
                { icon: MapPin, label: 'Location', value: employee.locationName },
                { icon: Clock, label: 'Assigned Shift', value: employee.shiftName },
                { icon: UserCheck, label: 'Reporting Manager', value: employee.managerName || 'Executive' },
                { icon: Calendar, label: 'Joining Date', value: formatDate(employee.joiningDate) },
                { icon: Briefcase, label: 'Employment Type', value: employee.employmentType.replace('_', ' ') },
              ].map((field) => {
                const Icon = field.icon;
                return (
                  <div
                    key={field.label}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      <Icon className="h-3 w-3" />
                      {field.label}
                    </div>
                    <div className="mt-1 truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {field.value}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'time' && (
            <div className="space-y-5">
              {balances.length > 0 && (
                <div>
                  <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Annual Leave Balances
                  </h4>
                  <div className="space-y-2">
                    {balances.map((b) => (
                      <div
                        key={b.balanceId}
                        className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs dark:border-slate-800"
                      >
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{b.leaveName}</span>
                        <span className="tabular-nums font-medium text-indigo-600 dark:text-indigo-400">
                          {b.isPaid ? `${b.remainingDays} / ${b.allocatedDays} days left` : `${b.usedDays} days taken`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Recent Attendance Logs
                </h4>
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                  {attendance.map((a) => (
                    <div key={a.attendanceId} className="flex items-center justify-between px-3.5 py-2.5 text-xs">
                      <span className="font-medium tabular-nums text-slate-700 dark:text-slate-300">
                        {formatDate(a.attendanceDate)}
                      </span>
                      <StatusBadge status={a.status} />
                    </div>
                  ))}
                  {attendance.length === 0 && (
                    <div className="p-4 text-center text-xs text-slate-400">No recent attendance records.</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === 'comp' && salary && (
            <div className="space-y-4">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/30">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                  <IndianRupee className="h-3.5 w-3.5" /> Monthly Base Compensation
                </div>
                <div className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {formatINR(salary.monthlyGrossBase)}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">
                  Estimated Pre-Tax Net: {formatINR(salary.monthlyNetEstimate)}
                </div>
              </div>

              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 text-xs dark:divide-slate-800 dark:border-slate-800">
                {[
                  ['Basic Salary', formatINR(salary.basicSalary)],
                  ['House Rent Allowance', formatINR(salary.houseAllowance)],
                  ['Travel Allowance', formatINR(salary.travelAllowance)],
                  ['PF Deduction', `-${formatINR(salary.pfDeduction)}`],
                  ['Insurance Deduction', `-${formatINR(salary.insuranceDeduction)}`],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between px-4 py-2.5">
                    <span className="text-slate-600 dark:text-slate-400">{k}</span>
                    <span className="font-semibold tabular-nums text-slate-900 dark:text-white">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {onEdit && hasPermission('EMPLOYEE_UPDATE') && (
          <div className="border-t border-slate-200 p-4 dark:border-slate-800">
            <button
              onClick={() => onEdit(employee)}
              className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Edit Employee Profile & Hierarchy
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
