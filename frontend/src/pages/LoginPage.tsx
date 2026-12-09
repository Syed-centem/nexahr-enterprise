import React, { useState } from 'react';
import { ArrowRight, KeyRound, Shield, Sparkles, UserCheck } from 'lucide-react';
import { extractApiError } from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

const DEMO_ROLES = [
  {
    role: 'EMPLOYEE',
    title: 'Employee',
    name: 'Anjali Sharma',
    code: 'EMP001',
    email: 'anjali@hrms.com',
    desc: 'Self profile, Shift check-in/out, Timesheets, Leave apply & Payslips',
    accent: 'border-sky-200 hover:border-sky-400 bg-sky-50/60 dark:border-sky-900 dark:bg-sky-950/30',
  },
  {
    role: 'MANAGER',
    title: 'Manager',
    name: 'Meera Nair',
    code: 'EMP002',
    email: 'meera@hrms.com',
    desc: 'Direct reports, Leave & Timesheet approval queue + Employee capabilities',
    accent: 'border-emerald-200 hover:border-emerald-400 bg-emerald-50/60 dark:border-emerald-900 dark:bg-emerald-950/30',
  },
  {
    role: 'HR',
    title: 'HR Partner',
    name: 'Kavya Iyer',
    code: 'EMP003',
    email: 'kavya@hrms.com',
    desc: 'Employee onboarding, Salary structures & Monthly Payroll generation',
    accent: 'border-amber-200 hover:border-amber-400 bg-amber-50/60 dark:border-amber-900 dark:bg-amber-950/30',
  },
  {
    role: 'ADMIN',
    title: 'System Admin',
    name: 'Vikram Rathore',
    code: 'EMP006',
    email: 'admin@hrms.com',
    desc: 'Full platform access, Live RBAC Matrix & Global JWT session control',
    accent: 'border-indigo-200 hover:border-indigo-400 bg-indigo-50/60 dark:border-indigo-900 dark:bg-indigo-950/30',
  },
];

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('anjali@hrms.com');
  const [password, setPassword] = useState('NexaHR@2026');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const performLogin = async (targetEmail: string, targetPassword: string) => {
    setLoading(true);
    setError(null);
    try {
      await login(targetEmail, targetPassword);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLogin(email, password);
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] dark:bg-slate-950">
      {/* Left Hero Panel */}
      <div className="hidden w-1/2 flex-col justify-between bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-950 p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-lg font-bold backdrop-blur">
            N
          </div>
          <span className="text-lg font-bold tracking-tight">NexaHR Enterprise</span>
        </div>

        <div className="max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-indigo-100">
            <Sparkles className="h-3.5 w-3.5" />
            6 Core Services • 18 Normalized MySQL Tables • Stateful JWT RBAC
          </div>
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            Modern Workforce Operations, Engineered for Precision.
          </h1>
          <p className="text-sm leading-relaxed text-indigo-100/85">
            Unified Identity & Dynamic RBAC, Org Hierarchy Cycle Guards, Shift-Aware Attendance & Overtime,
            Atomic Leave Approvals, and Immutable BigDecimal Payroll.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 border-t border-white/15 pt-6 text-xs text-indigo-100/80">
          <div>
            <div className="text-lg font-bold text-white">DB-Backed</div>
            Stateful JWT Sessions
          </div>
          <div>
            <div className="text-lg font-bold text-white">Real-Time</div>
            Dynamic RBAC Matrix
          </div>
          <div>
            <div className="text-lg font-bold text-white">Vector PDF</div>
            Digital Salary Payslips
          </div>
        </div>
      </div>

      {/* Right Login & Role Switcher Panel */}
      <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div>
            <div className="flex items-center gap-2 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 font-bold text-white">
                N
              </div>
              <span className="text-lg font-bold text-slate-900 dark:text-white">NexaHR Enterprise</span>
            </div>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Sign in to Workspace
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Use credentials below or launch instantly with a 1-click Role Switcher pill.
            </p>
          </div>

          {/* 1-Click Role Switcher Pills */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <UserCheck className="h-3.5 w-3.5 text-indigo-600" />
              One-Click Role Switcher
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {DEMO_ROLES.map((item) => (
                <button
                  key={item.role}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setEmail(item.email);
                    setPassword('NexaHR@2026');
                    performLogin(item.email, 'NexaHR@2026');
                  }}
                  className={`rounded-xl border p-3 text-left transition-all ${item.accent} disabled:opacity-60`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">{item.title}</span>
                    <span className="rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                      {item.code}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">{item.name}</div>
                  <div className="mt-0.5 truncate text-[11px] text-slate-500">{item.email}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
            <span className="mx-3 shrink text-[11px] uppercase tracking-wider text-slate-400">Or enter credentials</span>
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            {error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Corporate Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Password</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 pr-9 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
                />
                <KeyRound className="absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <Shield className="h-3.5 w-3.5" />
              Default seeded password: <code className="font-semibold text-slate-600 dark:text-slate-300">NexaHR@2026</code>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
