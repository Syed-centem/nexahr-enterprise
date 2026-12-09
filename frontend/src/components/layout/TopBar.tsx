import React, { useState } from 'react';
import { LogOut, Moon, RefreshCw, Sun, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const QUICK_ROLES = [
  { label: 'Employee', email: 'anjali@hrms.com', name: 'Anjali' },
  { label: 'Manager', email: 'meera@hrms.com', name: 'Meera' },
  { label: 'HR', email: 'kavya@hrms.com', name: 'Kavya' },
  { label: 'Admin', email: 'admin@hrms.com', name: 'Vikram' },
];

export const TopBar: React.FC<{ title: string }> = ({ title }) => {
  const { user, login, logout, refreshSession } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [switching, setSwitching] = useState(false);

  const handleQuickSwitch = async (email: string) => {
    if (user?.email === email || switching) return;
    setSwitching(true);
    try {
      await logout();
      await login(email, 'NexaHR@2026');
    } finally {
      setSwitching(false);
    }
  };

  return (
    <header className="no-print flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white/90 px-6 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
      <div>
        <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800 xl:flex">
          <span className="flex items-center gap-1 px-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <UserCheck className="h-3.5 w-3.5 text-indigo-500" />
            Role Switch:
          </span>
          {QUICK_ROLES.map((r) => {
            const active = user?.email === r.email;
            return (
              <button
                key={r.email}
                disabled={switching}
                onClick={() => handleQuickSwitch(r.email)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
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
          onClick={() => refreshSession()}
          title="Sync live DB permissions"
          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <RefreshCw className="h-4 w-4" />
        </button>

        <button
          onClick={toggleTheme}
          title="Toggle light/dark theme"
          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>

        <button
          onClick={() => logout()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-rose-950/50 dark:hover:text-rose-300"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </header>
  );
};
