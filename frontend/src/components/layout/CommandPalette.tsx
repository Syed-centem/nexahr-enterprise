import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CalendarClock,
  CalendarDays,
  Command,
  IndianRupee,
  LayoutDashboard,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  UserCheck,
  UserCog,
  Users,
} from 'lucide-react';
import { employeeApi } from '../../api/employeeApi';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { EmployeeDto } from '../../types/hrms';
import { NavTab } from './Sidebar';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (tab: NavTab) => void;
  onOpenProfile: () => void;
}

const ROLE_OPTIONS = [
  { label: 'Switch to Employee (Anjali Sharma)', email: 'anjali@hrms.com' },
  { label: 'Switch to Manager (Meera Nair)', email: 'meera@hrms.com' },
  { label: 'Switch to HR Partner (Kavya Iyer)', email: 'kavya@hrms.com' },
  { label: 'Switch to Admin (Vikram Rathore)', email: 'admin@hrms.com' },
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onNavigate,
  onOpenProfile,
}) => {
  const { user, login, logout, hasPermission } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [employees, setEmployees] = useState<EmployeeDto[]>([]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    employeeApi
      .list({ page: 0, size: 25 })
      .then((res) => setEmployees(res.content))
      .catch(() => {});
  }, [open]);

  const actions = useMemo(() => {
    const navs: { id: string; group: string; label: string; icon: React.ElementType; run: () => void }[] = [
      { id: 'nav-dashboard', group: 'Navigate', label: 'Command Center Dashboard', icon: LayoutDashboard, run: () => onNavigate('dashboard') },
      { id: 'nav-directory', group: 'Navigate', label: 'People Directory & Org Chart', icon: Users, run: () => onNavigate('directory') },
      { id: 'nav-attendance', group: 'Navigate', label: 'Shift Attendance & Timesheets', icon: CalendarClock, run: () => onNavigate('attendance') },
      { id: 'nav-leaves', group: 'Navigate', label: 'Leave Balances & Requests', icon: CalendarDays, run: () => onNavigate('leaves') },
      { id: 'nav-payroll', group: 'Navigate', label: 'Payroll Engine & Payslips', icon: IndianRupee, run: () => onNavigate('payroll') },
      { id: 'nav-org', group: 'Navigate', label: 'Organization & Shift Setup', icon: Building2, run: () => onNavigate('organization') },
    ];

    if (hasPermission('ROLE_MANAGE')) {
      navs.push({
        id: 'nav-rbac',
        group: 'Navigate',
        label: 'Admin Live RBAC Matrix',
        icon: ShieldCheck,
        run: () => onNavigate('rbac'),
      });
    }

    const quick = [
      {
        id: 'act-profile',
        group: 'Quick Actions',
        label: 'Edit My Personal Profile',
        icon: UserCog,
        run: () => onOpenProfile(),
      },
      {
        id: 'act-theme',
        group: 'Quick Actions',
        label: `Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`,
        icon: theme === 'light' ? Moon : Sun,
        run: () => toggleTheme(),
      },
      ...ROLE_OPTIONS.filter((r) => r.email !== user?.email).map((r) => ({
        id: `role-${r.email}`,
        group: 'Role Switcher',
        label: r.label,
        icon: UserCheck,
        run: async () => {
          await logout();
          await login(r.email, 'NexaHR@2026');
          toast.success('Role switched', r.label);
        },
      })),
    ];

    const people = employees.map((emp) => ({
      id: `emp-${emp.employeeId}`,
      group: 'Employees',
      label: `${emp.fullName} (${emp.employeeCode}) — ${emp.designationName}`,
      icon: Users,
      run: () => onNavigate('directory'),
    }));

    const all = [...navs, ...quick, ...people];
    const q = query.trim().toLowerCase();
    if (!q) return all.slice(0, 12);
    return all.filter((item) => item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q));
  }, [employees, hasPermission, login, logout, onNavigate, onOpenProfile, query, theme, toast, toggleTheme, user?.email]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[90] flex items-start justify-center bg-slate-950/60 px-4 pt-20 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-elevated animate-fade-up dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to workspace, switch role, or find an employee..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
          />
          <kbd className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:border-slate-700 dark:bg-slate-800">
            ESC
          </kbd>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {actions.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  item.run();
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs transition hover:bg-indigo-50 hover:text-indigo-700 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-300"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{item.label}</span>
                </div>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  {item.group}
                </span>
              </button>
            );
          })}
          {actions.length === 0 && (
            <div className="flex flex-col items-center justify-center py-10 text-xs text-slate-500">
              <Command className="mb-2 h-5 w-5 text-slate-400" />
              No matching commands or employees found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
