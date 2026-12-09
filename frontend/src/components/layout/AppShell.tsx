import React from 'react';
import { NavTab, Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

const TAB_TITLES: Record<NavTab, string> = {
  dashboard: 'Executive & Personal Command Center',
  directory: 'Employee Directory & Org Hierarchy',
  attendance: 'Shift Attendance & Timesheets',
  leaves: 'Leave Balances & Approval Workflows',
  payroll: 'Payroll Engine & Digital Payslips',
  organization: 'Organization & Shift Configuration',
  rbac: 'Live Dynamic RBAC & Session Controls',
};

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ activeTab, onSelectTab, children }) => {
  return (
    <div className="flex min-h-screen bg-[#F8FAFC] dark:bg-slate-950">
      <Sidebar activeTab={activeTab} onSelectTab={onSelectTab} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title={TAB_TITLES[activeTab]} />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
};
