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
  const [balances, setBalances] = useState<LeaveBalanceDto[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecordDto[]>([]);
  const [salary, setSalary] = useState<EmployeeSalaryDto | null>(null);

  useEffect(() => {
    if (!employee) return;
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
        attendanceApi.getMyAttendance().then((d) => !cancelled && setAttendance(d.slice(0, 6))).catch(() => {});
      } else {
        leaveApi.getEmployeeBalances(employee.employeeId).then((d) => !cancelled && setBalances(d)).catch(() => {});
        attendanceApi
          .listAll({ employeeId: employee.employeeId, page: 0, size: 6 })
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
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
              {getInitials(employee.fullName)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">{employee.fullName}</h3>
                <StatusBadge status={employee.status} />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {employee.employeeCode} • {employee.designationName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Core Metadata */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                <span className="truncate">{employee.email || '—'}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                <span>{employee.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                <span>{employee.departmentName}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                <span>{employee.locationName}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                <span>{employee.shiftName}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                <span>Mgr: {employee.managerName || 'Executive'}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <span>Joined {formatDate(employee.joiningDate)}</span>
              </div>
              <div className="text-slate-600 dark:text-slate-300">
                <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[11px] font-medium dark:bg-slate-700">
                  {employee.employmentType.replace('_', ' ')}
                </span>
              </div>
            </div>
          </div>

          {/* Salary Snapshot */}
          {salary && (
            <div>
              <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <IndianRupee className="h-3.5 w-3.5 text-indigo-500" />
                Compensation Structure
              </h4>
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500">Basic Salary</div>
                  <div className="mt-1 text-sm font-semibold tabular-nums">{formatINR(salary.basicSalary)}</div>
                </div>
                <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500">Monthly Gross</div>
                  <div className="mt-1 text-sm font-semibold text-emerald-600 tabular-nums">
                    {formatINR(salary.monthlyGrossBase)}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500">Est. Net</div>
                  <div className="mt-1 text-sm font-semibold text-indigo-600 tabular-nums">
                    {formatINR(salary.monthlyNetEstimate)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Leave Balances */}
          {balances.length > 0 && (
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Annual Leave Balances
              </h4>
              <div className="space-y-2">
                {balances.map((b) => (
                  <div
                    key={b.balanceId}
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-800"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-200">{b.leaveName}</span>
                    <span className="tabular-nums text-slate-500">
                      {b.isPaid ? `${b.remainingDays} / ${b.allocatedDays} days left` : `${b.usedDays} days taken`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Attendance */}
          {attendance.length > 0 && (
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Recent Attendance Logs
              </h4>
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {attendance.map((a) => (
                  <div key={a.attendanceId} className="flex items-center justify-between px-3 py-2 text-xs">
                    <span className="font-medium tabular-nums text-slate-700 dark:text-slate-300">
                      {formatDate(a.attendanceDate)}
                    </span>
                    <StatusBadge status={a.status} />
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
              className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Edit Employee Profile & Hierarchy
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
