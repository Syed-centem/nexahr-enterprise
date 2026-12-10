import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, KeyRound, Lock, Shield, Sparkles, UserCheck, Wallet } from 'lucide-react';
import { extractApiError } from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

const DEMO_ROLES = [
  {
    role: 'EMPLOYEE',
    title: 'Employee',
    name: 'Anjali Sharma',
    code: 'EMP001',
    email: 'anjali@hrms.com',
    badge: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
    accent: 'border-slate-200 hover:border-sky-400 hover:bg-sky-50/40 dark:border-slate-800 dark:hover:border-sky-700 dark:hover:bg-sky-950/30',
  },
  {
    role: 'MANAGER',
    title: 'Manager',
    name: 'Meera Nair',
    code: 'EMP002',
    email: 'meera@hrms.com',
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
    accent: 'border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 dark:border-slate-800 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/30',
  },
  {
    role: 'HR',
    title: 'HR Partner',
    name: 'Kavya Iyer',
    code: 'EMP003',
    email: 'kavya@hrms.com',
    badge: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
    accent: 'border-slate-200 hover:border-amber-400 hover:bg-amber-50/40 dark:border-slate-800 dark:hover:border-amber-700 dark:hover:bg-amber-950/30',
  },
  {
    role: 'ADMIN',
    title: 'System Admin',
    name: 'Vikram Rathore',
    code: 'EMP006',
    email: 'admin@hrms.com',
    badge: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
    accent: 'border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 dark:border-slate-800 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30',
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
    <div className="flex min-h-screen bg-[#F6F8FC] dark:bg-[#090D16]">
      {/* Left Architectural Showcase Panel */}
      <div className="relative hidden w-[52%] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#1E1B4B] via-[#312E81] to-[#090D16] p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-violet-500/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 font-display text-lg font-extrabold backdrop-blur ring-1 ring-white/25">
            N
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight">NexaHR Enterprise</span>
            <span className="ml-2 rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-200 ring-1 ring-emerald-400/30">
              v1.0 Live
            </span>
          </div>
        </div>

        <div className="relative max-w-xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-indigo-100 ring-1 ring-white/15">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            6 Core Services • 18 Normalized Tables • Stateful DB-Backed JWT
          </div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.15] tracking-tight">
            The Operating System for High-Trust Workforce Operations.
          </h1>
          <p className="text-sm leading-relaxed text-indigo-100/80">
            Real-time dynamic RBAC, cycle-guarded reporting trees, shift-aware attendance & overtime,
            atomic leave approvals, and immutable BigDecimal payroll with vector PDF payslips.
          </p>

          {/* Glassmorphic Live Feature Preview Cards */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-md ring-1 ring-white/15">
              <div className="flex items-center justify-between text-xs text-indigo-200">
                <span>Payroll Engine</span>
                <Wallet className="h-4 w-4 text-emerald-300" />
              </div>
              <div className="mt-2 font-display text-xl font-bold tabular-nums">₹7,33,650</div>
              <div className="mt-1 flex items-center gap-1 text-[11px] text-emerald-300">
                <CheckCircle2 className="h-3 w-3" /> BigDecimal HALF_UP Verified
              </div>
            </div>

            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-md ring-1 ring-white/15">
              <div className="flex items-center justify-between text-xs text-indigo-200">
                <span>Dynamic Security</span>
                <Lock className="h-4 w-4 text-amber-300" />
              </div>
              <div className="mt-2 font-display text-xl font-bold">Instant RBAC</div>
              <div className="mt-1 text-[11px] text-indigo-200/85">
                Per-request MySQL permission enforcement
              </div>
            </div>
          </div>
        </div>

        <div className="relative grid grid-cols-3 gap-4 border-t border-white/15 pt-6 text-xs text-indigo-100/80">
          <div>
            <div className="font-display text-base font-bold text-white">Stateful JWT</div>
            Session table verified
          </div>
          <div>
            <div className="font-display text-base font-bold text-white">Atomic Leave</div>
            Balance + attendance sync
          </div>
          <div>
            <div className="font-display text-base font-bold text-white">Vector PDF</div>
            Print-ready payslips
          </div>
        </div>
      </div>

      {/* Right Sign-In & Role Switcher Panel */}
      <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6 animate-fade-up">
          <div>
            <div className="flex items-center gap-2 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 font-display font-bold text-white">
                N
              </div>
              <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
                NexaHR Enterprise
              </span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Welcome to NexaHR
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Launch instantly with a 1-click Role Switcher persona or enter your credentials.
            </p>
          </div>

          {/* 1-Click Role Switcher Cards */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <UserCheck className="h-3.5 w-3.5 text-indigo-600" />
              One-Click Role Switcher
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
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
                  className={`group rounded-2xl border bg-white p-3.5 text-left shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:shadow-elevated dark:bg-slate-900 ${item.accent} disabled:opacity-60`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${item.badge}`}>
                      {item.title}
                    </span>
                    <span className="font-mono text-[10px] font-semibold text-slate-400">{item.code}</span>
                  </div>
                  <div className="mt-2 font-display text-sm font-bold text-slate-900 dark:text-white">
                    {item.name}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-slate-500">{item.email}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
            <span className="mx-3 shrink text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Or sign in manually
            </span>
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900"
          >
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Corporate Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 pr-10 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
                />
                <KeyRound className="absolute right-3.5 top-3 h-4 w-4 text-slate-400" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60"
            >
              {loading ? 'Authenticating...' : 'Sign In to Workspace'}
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <Shield className="h-3.5 w-3.5" />
              Default demo password:{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                NexaHR@2026
              </code>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
