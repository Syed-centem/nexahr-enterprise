import React, { useEffect, useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { NavTab } from './components/layout/Sidebar';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AttendancePage } from './pages/AttendancePage';
import { DashboardPage } from './pages/DashboardPage';
import { DirectoryPage } from './pages/DirectoryPage';
import { LeavePage } from './pages/LeavePage';
import { LoginPage } from './pages/LoginPage';
import { OrganizationPage } from './pages/OrganizationPage';
import { PayrollPage } from './pages/PayrollPage';
import { RbacAdminPage } from './pages/RbacAdminPage';

const AuthenticatedApp: React.FC = () => {
  const { user, loading, hasPermission } = useAuth();
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');

  useEffect(() => {
    if (activeTab === 'rbac' && !hasPermission('ROLE_MANAGE')) {
      setActiveTab('dashboard');
    }
  }, [activeTab, hasPermission]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F6F8FC] dark:bg-[#090D16]">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-medium text-slate-600 shadow-card dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          Loading NexaHR Enterprise...
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <AppShell activeTab={activeTab} onSelectTab={setActiveTab}>
      {activeTab === 'dashboard' && <DashboardPage onNavigate={setActiveTab} />}
      {activeTab === 'directory' && <DirectoryPage />}
      {activeTab === 'attendance' && <AttendancePage />}
      {activeTab === 'leaves' && <LeavePage />}
      {activeTab === 'payroll' && <PayrollPage />}
      {activeTab === 'organization' && <OrganizationPage />}
      {activeTab === 'rbac' && <RbacAdminPage />}
    </AppShell>
  );
};

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <AuthenticatedApp />
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
