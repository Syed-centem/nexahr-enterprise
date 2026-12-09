import React, { useEffect, useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { NavTab } from './components/layout/Sidebar';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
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
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] dark:bg-slate-950">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-300">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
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
      {activeTab === 'dashboard' && <DashboardPage />}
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
      <AuthProvider>
        <AuthenticatedApp />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
