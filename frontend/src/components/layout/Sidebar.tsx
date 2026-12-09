import React from 'react';
import {
  Building2,
  CalendarClock,
  CalendarDays,
  IndianRupee,
  LayoutDashboard,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export type NavTab =
  | 'dashboard'
  | 'directory'
  | 'attendance'
  | 'leaves'
  | 'payroll'
  | 'organization'
  | 'rbac';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onSelectTab }) => {
  const { user, hasPermission } = useAuth();

  const items: { id: NavTab; label: string; icon: React.ElementType; visible: boolean }[] = [
    { id: 'dashboard', label: 'Command Center', icon: LayoutDashboard, visible: true },
    { id: 'directory', label: 'People & Org Chart', icon: Users, visible: true },
    { id: 'attendance', label: 'Attendance & Time', icon: CalendarClock, visible: true },
    { id: 'leaves', label: 'Leave Management', icon: CalendarDays, visible: true },
    { id: 'payroll', label: 'Payroll & Payslips', icon: IndianRupee, visible: true },
    { id: 'organization', label: 'Organization Setup', icon: Building2, visible: true },
    {
      id: 'rbac',
      label: 'Admin RBAC Matrix',
      icon: ShieldCheck,
      visible: hasPermission('ROLE_MANAGE'),
    },
  ];

  return (
    <aside className="no-print flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-5 dark:border-slate-800">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 font-bold text-white shadow-sm">
          N
        </div>
        <div>
          <div className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
            NexaHR <span className="font-medium text-indigo-600 dark:text-indigo-400">Enterprise</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">PeopleOS • Core HRMS</div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        <div className="px-3 pb-1.5 pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </div>
        {items
          .filter((i) => i.visible)
          .map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-indigo-600 dark:text-indigo-400' : ''}`} />
                {item.label}
              </button>
            );
          })}
      </nav>

      {user && (
        <div className="border-t border-slate-200 p-4 dark:border-slate-800">
          <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900 dark:text-white">{user.fullName}</span>
              <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                {user.roles[0]}
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {user.employeeCode} • {user.departmentName}
            </div>
            <div className="mt-2 text-[10px] text-slate-400">
              {user.permissions.length} active DB permissions
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
