import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { QareProvider, useQare } from './context/QareContext';
import { AuthPage } from './components/AuthPage';
import { AppLayout } from './components/Layout';
import { DashboardHome } from './components/DashboardHome';
import { BrandMonitoringPage } from './components/BrandMonitoringPage';
import { ComplaintAnalysisPage } from './components/ComplaintAnalysisPage';
import { ComplaintsPage } from './components/ComplaintsPage';
import { BrandOverviewPage } from './components/BrandOverviewPage';
import { ProfileSettingsPage } from './components/ProfileSettingsPage';

const ToastStack: React.FC = () => {
  const { toasts, dismissToast } = useQare();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none">
      {toasts.map((toast) => {
        const colors =
          toast.type === 'success'
            ? 'bg-emerald-600 text-white'
            : toast.type === 'error'
              ? 'bg-rose-600 text-white'
              : 'bg-slate-900 dark:bg-slate-800 text-white';

        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error'
              ? AlertCircle
              : Info;

        return (
          <div
            key={toast.id}
            role="status"
            className={`${colors} pointer-events-auto rounded-2xl px-4 py-3 shadow-xl flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Icon className="w-4 h-4 shrink-0" />
              <span className="leading-snug">{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="p-1 rounded-full hover:bg-white/15 shrink-0 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

const QareShell: React.FC = () => {
  const { ready, currentUser, activePage } = useQare();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [brandModalOpen, setBrandModalOpen] = useState(false);

  if (!ready) {
    return (
      <div className="min-h-screen bg-[#1673F9] flex items-center justify-center text-white font-extrabold text-lg">
        QARE...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <>
        <ToastStack />
        <AuthPage />
      </>
    );
  }

  return (
    <>
      <ToastStack />
      <AppLayout
        drawerOpen={drawerOpen}
        setDrawerOpen={setDrawerOpen}
        onOpenBrandModal={() => setBrandModalOpen(true)}
        brandModalOpen={brandModalOpen}
        setBrandModalOpen={setBrandModalOpen}
      >
        {activePage === 'home' && (
          <DashboardHome
            onOpenDrawer={() => setDrawerOpen(true)}
            onOpenBrandModal={() => setBrandModalOpen(true)}
          />
        )}
        {activePage === 'monitoring' && <BrandMonitoringPage />}
        {activePage === 'analysis' && <ComplaintAnalysisPage />}
        {activePage === 'complaints' && <ComplaintsPage />}
        {activePage === 'overview' && <BrandOverviewPage />}
        {activePage === 'profile' && (
          <ProfileSettingsPage onOpenBrandModal={() => setBrandModalOpen(true)} />
        )}
      </AppLayout>
    </>
  );
};

export default function App() {
  return (
    <QareProvider>
      <QareShell />
    </QareProvider>
  );
}
