import React, { useState } from 'react';
import { LogOut, Menu, Moon, RefreshCw, Search, Sun, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';

const QUICK_ROLES = [
  { label: 'Employee', email: 'anjali@hrms.com', code: 'EMP001' },
  { label: 'Manager', email: 'meera@hrms.com', code: 'EMP002' },
  { label: 'HR', email: 'kavya@hrms.com', code: 'EMP003' },
  { label: 'Admin', email: 'admin@hrms.com', code: 'EMP006' },
];

interface TopBarProps {
  title: string;
  subtitle: string;
  onOpenCommand: () => void;
  onOpenMobileMenu: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  title,
  subtitle,
  onOpenCommand,
  onOpenMobileMenu,
}) => {
  const { user, login, logout, refreshSession } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();
  const [switching, setSwitching] = useState(false);

  const handleQuickSwitch = async (email: string, label: string) => {
    if (user?.email === email || switching) return;
    setSwitching(true);
    try {
      await logout();
      await login(email, 'NexaHR@2026');
      toast.success(`Switched to ${label}`, `Authenticated as ${email}`);
    } finally {
      setSwitching(false);
    }
  };

  const handleSync = async () => {
    await refreshSession();
    toast.info('Permissions synced', 'Loaded latest RBAC authorities from database.');
  };

  return (
    <header className="no-print sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-xl sm:px-6 dark:border-slate-800/80 dark:bg-[#0D1322]/85">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-300"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate font-display text-base font-bold tracking-tight text-slate-900 sm:text-lg dark:text-white">
            {title}
          </h1>
          <p className="hidden truncate text-[11px] text-slate-500 sm:block dark:text-slate-400">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Command Palette Trigger */}
        <button
          onClick={onOpenCommand}
          className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-1.5 text-xs text-slate-500 transition hover:border-indigo-300 hover:bg-white md:inline-flex dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-400 dark:hover:border-slate-600"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Quick jump...</span>
          <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:border-slate-700 dark:bg-slate-900">
            Ctrl K
          </kbd>
        </button>

        {/* Live 1-Click Role Switcher */}
        <div className="hidden items-center gap-1 rounded-xl border border-slate-200 bg-slate-50/90 p-1 xl:flex dark:border-slate-700/80 dark:bg-slate-800/70">
          <span className="flex items-center gap-1 px-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <UserCheck className="h-3.5 w-3.5 text-indigo-500" />
            Role:
          </span>
          {QUICK_ROLES.map((r) => {
            const active = user?.email === r.email;
            return (
              <button
                key={r.email}
                disabled={switching}
                onClick={() => handleQuickSwitch(r.email, r.label)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {r.label}
              </button>
            );
          })}
        </div>

        <button
          onClick={handleSync}
          title="Sync live DB permissions"
          className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700/80 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <RefreshCw className="h-4 w-4" />
        </button>

        <button
          onClick={toggleTheme}
          title="Toggle light/dark theme"
          className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700/80 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>

        <button
          onClick={() => logout()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700/80 dark:text-slate-200 dark:hover:border-rose-900 dark:hover:bg-rose-950/50 dark:hover:text-rose-300"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
};
