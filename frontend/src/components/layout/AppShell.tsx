import React, { useEffect, useState } from 'react';
import {
  Building2,
  CalendarClock,
  CalendarDays,
  IndianRupee,
  LayoutDashboard,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SelfProfileModal } from '../employee/SelfProfileModal';
import { CommandPalette } from './CommandPalette';
import { NavTab, Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

const TAB_META: Record<NavTab, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Executive & Personal Command Center',
    subtitle: 'Live workforce analytics, shift clock, and team approvals',
  },
  directory: {
    title: 'People Directory & Org Chart',
    subtitle: 'Searchable talent directory, Employee 360° profiles, and reporting trees',
  },
  attendance: {
    title: 'Attendance & Timesheets',
    subtitle: 'Shift-aware check-in/out, monthly heatmaps, and work log reviews',
  },
  leaves: {
    title: 'Leave Balances & Approvals',
    subtitle: 'Annual entitlements, live impact previews, and atomic approvals',
  },
  payroll: {
    title: 'Payroll Engine & Digital Payslips',
    subtitle: 'BigDecimal salary snapshots, draft adjustments, and vector PDF payslips',
  },
  organization: {
    title: 'Organization & Shift Setup',
    subtitle: 'Departments, designations, office locations, and shift grace schedules',
  },
  rbac: {
    title: 'Live Dynamic RBAC & Sessions',
    subtitle: 'Real-time role × permission toggles and stateful JWT controls',
  },
};

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ activeTab, onSelectTab, children }) => {
  const { hasPermission } = useAuth();
  const [commandOpen, setCommandOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const mobileItems: { id: NavTab; label: string; icon: React.ElementType; visible: boolean }[] = [
    { id: 'dashboard', label: 'Command Center', icon: LayoutDashboard, visible: true },
    { id: 'directory', label: 'People & Org Chart', icon: Users, visible: true },
    { id: 'attendance', label: 'Attendance & Time', icon: CalendarClock, visible: true },
    { id: 'leaves', label: 'Leave & Time Off', icon: CalendarDays, visible: true },
    { id: 'payroll', label: 'Payroll & Payslips', icon: IndianRupee, visible: true },
    { id: 'organization', label: 'Organization Setup', icon: Building2, visible: true },
    { id: 'rbac', label: 'Admin RBAC Matrix', icon: ShieldCheck, visible: hasPermission('ROLE_MANAGE') },
  ];

  return (
    <div className="flex min-h-screen bg-[#F6F8FC] dark:bg-[#090D16]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        onOpenProfile={() => setProfileOpen(true)}
      />

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex bg-slate-950/60 backdrop-blur-sm lg:hidden">
          <div className="flex w-72 flex-col bg-white p-4 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <span className="font-display text-sm font-bold text-slate-900 dark:text-white">NexaHR Enterprise</span>
              <button onClick={() => setMobileMenuOpen(false)} className="rounded-lg p-1 text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-1">
              {mobileItems
                .filter((i) => i.visible)
                .map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onSelectTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                        active
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  );
                })}
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          title={TAB_META[activeTab].title}
          subtitle={TAB_META[activeTab].subtitle}
          onOpenCommand={() => setCommandOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          <div key={activeTab} className="animate-fade-up">
            {children}
          </div>
        </main>
      </div>

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onNavigate={onSelectTab}
        onOpenProfile={() => setProfileOpen(true)}
      />
      <SelfProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
    </div>
  );
};
