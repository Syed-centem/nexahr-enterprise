import React from 'react';
import {
  Building2,
  CalendarClock,
  CalendarDays,
  IndianRupee,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  UserCog,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/formatters';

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
  onOpenProfile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onSelectTab, onOpenProfile }) => {
  const { user, hasPermission } = useAuth();

  const coreItems: { id: NavTab; label: string; icon: React.ElementType; visible: boolean }[] = [
    { id: 'dashboard', label: 'Command Center', icon: LayoutDashboard, visible: true },
    { id: 'directory', label: 'People & Org Chart', icon: Users, visible: true },
    { id: 'attendance', label: 'Attendance & Time', icon: CalendarClock, visible: true },
    { id: 'leaves', label: 'Leave & Time Off', icon: CalendarDays, visible: true },
    { id: 'payroll', label: 'Payroll & Payslips', icon: IndianRupee, visible: true },
  ];

  const adminItems: { id: NavTab; label: string; icon: React.ElementType; visible: boolean }[] = [
    { id: 'organization', label: 'Organization Setup', icon: Building2, visible: true },
    { id: 'rbac', label: 'Admin RBAC Matrix', icon: ShieldCheck, visible: hasPermission('ROLE_MANAGE') },
  ];

  return (
    <aside className="no-print hidden w-64 shrink-0 flex-col border-r border-slate-200/80 bg-white/95 backdrop-blur-xl lg:flex dark:border-slate-800/80 dark:bg-[#0D1322]/95">
      {/* Brand Header */}
      <div className="flex h-16 items-center gap-3 border-b border-slate-200/80 px-5 dark:border-slate-800/80">
        <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-violet-600 font-display text-sm font-extrabold text-white shadow-sm">
          N
          <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-400 dark:border-[#0D1322]" />
        </div>
        <div>
          <div className="font-display text-sm font-bold tracking-tight text-slate-900 dark:text-white">
            NexaHR <span className="text-indigo-600 dark:text-indigo-400">Enterprise</span>
          </div>
          <div className="flex items-center gap-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">
            <Sparkles className="h-2.5 w-2.5 text-indigo-500" />
            PeopleOS • Cloud Ready
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-6 overflow-y-auto p-3.5">
        <div>
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
            Core Operations
          </div>
          <div className="space-y-1">
            {coreItems
              .filter((i) => i.visible)
              .map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectTab(item.id)}
                    className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all ${
                      active
                        ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                    }`}
                  >
                    <Icon className={`h-4 w-4 transition-transform group-hover:scale-105 ${active ? 'text-white' : 'text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
          </div>
        </div>

        <div>
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
            Governance & Config
          </div>
          <div className="space-y-1">
            {adminItems
              .filter((i) => i.visible)
              .map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectTab(item.id)}
                    className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all ${
                      active
                        ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                    }`}
                  >
                    <Icon className={`h-4 w-4 transition-transform group-hover:scale-105 ${active ? 'text-white' : 'text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
          </div>
        </div>
      </nav>

      {/* User Card */}
      {user && (
        <div className="border-t border-slate-200/80 p-3.5 dark:border-slate-800/80">
          <button
            onClick={onOpenProfile}
            className="group flex w-full items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-2.5 text-left transition hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-xs font-bold text-white shadow-sm">
              {getInitials(user.fullName)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <span className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                  {user.fullName}
                </span>
                <UserCog className="h-3.5 w-3.5 shrink-0 text-slate-400 opacity-0 transition group-hover:opacity-100" />
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                <span className="rounded bg-indigo-100 px-1.5 py-0.2 font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  {user.roles[0]}
                </span>
                <span className="truncate">{user.employeeCode}</span>
              </div>
            </div>
          </button>
        </div>
      )}
    </aside>
  );
};
