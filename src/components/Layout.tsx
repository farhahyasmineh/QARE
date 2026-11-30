import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  Building2,
  ChevronDown,
  Home,
  LogOut,
  MessageSquareWarning,
  Moon,
  PieChart,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useQare } from '../context/QareContext';
import { AppPage } from '../types';
import { t } from '../utils/i18n';
import { QareLogoMark, UserAvatar } from './Illustrations';
import { BrandModal } from './BrandModal';

interface LayoutProps {
  children: React.ReactNode;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  onOpenBrandModal: () => void;
  brandModalOpen: boolean;
  setBrandModalOpen: (open: boolean) => void;
}

export const AppLayout: React.FC<LayoutProps> = ({
  children,
  drawerOpen,
  setDrawerOpen,
  onOpenBrandModal,
  brandModalOpen,
  setBrandModalOpen,
}) => {
  const {
    currentUser,
    activePage,
    setActivePage,
    setSelectedComplaintId,
    brands,
    activeBrand,
    setActiveBrandId,
    theme,
    toggleTheme,
    language,
    setLanguage,
    logout,
  } = useQare();

  const [brandDropdownOpen, setBrandDropdownOpen] = useState(false);

  const navigate = (page: AppPage) => {
    if (page !== 'complaints') {
      setSelectedComplaintId(null);
    }
    setActivePage(page);
    setDrawerOpen(false);
  };

  const navItems: { id: AppPage; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: t(language, 'home'), icon: <Home className="w-5 h-5" /> },
    {
      id: 'monitoring',
      label: t(language, 'monitoringBrand'),
      icon: <Activity className="w-5 h-5" />,
    },
    {
      id: 'complaints',
      label: t(language, 'complaintsBrand'),
      icon: <MessageSquareWarning className="w-5 h-5" />,
    },
    {
      id: 'analysis',
      label: t(language, 'analysis'),
      icon: <PieChart className="w-5 h-5" />,
    },
    {
      id: 'overview',
      label: t(language, 'brandOverview'),
      icon: <BarChart3 className="w-5 h-5" />,
    },
    {
      id: 'profile',
      label: t(language, 'profile'),
      icon: <User className="w-5 h-5" />,
    },
  ];

  // Bottom 5 tabs matching PDF Pages 2-5
  const mobileBottomTabs: { id: AppPage; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { id: 'monitoring', label: 'Monitor', icon: <Activity className="w-5 h-5" /> },
    { id: 'complaints', label: 'Complaints', icon: <MessageSquareWarning className="w-5 h-5" /> },
    { id: 'analysis', label: 'Analysis', icon: <PieChart className="w-5 h-5" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 fixed inset-y-0 left-0 z-30">
        {/* Brand Header */}
        <div className="bg-[#1673F9] px-5 py-5 text-white flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <QareLogoMark className="w-8 h-8" variant="yellow" />
            <span className="text-xl font-extrabold tracking-tight">QARE</span>
          </button>
          <div className="flex items-center gap-1 bg-white/15 rounded-lg p-0.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setLanguage('id')}
              className={`px-2 py-0.5 rounded-md cursor-pointer ${
                language === 'id' ? 'bg-[#FFD900] text-slate-900' : 'text-white'
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2 py-0.5 rounded-md cursor-pointer ${
                language === 'en' ? 'bg-[#FFD900] text-slate-900' : 'text-white'
              }`}
            >
              EN
            </button>
          </div>
        </div>

        {/* Active Brand Selector */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 relative">
          <div className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 mb-1.5">
            {t(language, 'activeBrand')}
          </div>
          <button
            type="button"
            onClick={() => setBrandDropdownOpen((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-[#1673F9] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
                style={{ backgroundColor: activeBrand?.accentColor || '#1673F9' }}
              >
                {activeBrand ? activeBrand.name.slice(0, 2).toUpperCase() : 'QB'}
              </div>
              <div className="text-left min-w-0">
                <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {activeBrand ? activeBrand.name : language === 'id' ? 'Pilih Brand' : 'Select Brand'}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {activeBrand ? activeBrand.industry : language === 'id' ? 'Belum ada brand' : 'No brands yet'}
                </div>
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          {brandDropdownOpen && (
            <div className="absolute left-4 right-4 top-[88px] z-40 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl p-1.5 space-y-1">
              {brands.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setActiveBrandId(b.id);
                    setBrandDropdownOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-sm cursor-pointer ${
                    activeBrand?.id === b.id
                      ? 'bg-blue-50 dark:bg-blue-950/50 text-[#1673F9] font-bold'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-700/60 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: b.accentColor }}
                  />
                  <span className="truncate flex-1">{b.name}</span>
                  {b.isDemo && (
                    <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                      DEMO
                    </span>
                  )}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setBrandDropdownOpen(false);
                  onOpenBrandModal();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-[#1673F9] hover:bg-blue-50 dark:hover:bg-slate-700/60 border-t border-slate-100 dark:border-slate-700 mt-1 pt-2.5 cursor-pointer"
              >
                <Building2 className="w-4 h-4" />
                <span>{t(language, 'manageBrands')}</span>
              </button>
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#1673F9] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Sidebar User & Theme */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#1673F9] px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </button>

            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 px-2.5 py-1.5 rounded-lg cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{t(language, 'logout')}</span>
            </button>
          </div>

          {currentUser && (
            <button
              type="button"
              onClick={() => navigate('profile')}
              className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left cursor-pointer"
            >
              <UserAvatar name={currentUser.fullName} avatarId={currentUser.avatarId} sizeClass="w-9 h-9 text-xs" />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {currentUser.fullName}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {currentUser.email}
                </div>
              </div>
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Slide-Over Hamburger Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col z-10">
            <div className="bg-[#1673F9] p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <QareLogoMark className="w-7 h-7" variant="yellow" />
                <span className="text-lg font-extrabold">QARE</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 border-b border-slate-100 dark:border-slate-800">
              <div className="text-xs font-semibold text-slate-400 mb-2">
                {t(language, 'activeBrand')}
              </div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {brands.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setActiveBrandId(b.id);
                      setDrawerOpen(false);
                    }}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                      activeBrand?.id === b.id
                        ? 'bg-blue-50 dark:bg-blue-950/50 text-[#1673F9]'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: b.accentColor }}
                    />
                    <span className="truncate flex-1 text-left">{b.name}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenBrandModal();
                }}
                className="mt-2.5 w-full py-2 rounded-xl bg-[#FFD900] text-slate-900 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Building2 className="w-4 h-4" />
                <span>{t(language, 'manageBrands')}</span>
              </button>
            </div>

            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${
                    activePage === item.id
                      ? 'bg-[#1673F9] text-white'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <button
                type="button"
                onClick={toggleTheme}
                className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
              </button>
              <button
                type="button"
                onClick={logout}
                className="flex items-center gap-1.5 text-xs font-bold text-rose-600 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t(language, 'logout')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-64 xl:pl-72 min-w-0 pb-20 lg:pb-10">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>

      {/* Mobile Yellow Bottom Navigation matching PDF Pages 2-5 */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFD900] border-t border-yellow-400 shadow-[0_-4px_16px_rgba(0,0,0,0.08)]"
      >
        <div className="grid grid-cols-5 items-center h-16 px-2 max-w-lg mx-auto">
          {mobileBottomTabs.map((tab) => {
            const isActive =
              activePage === tab.id || (tab.id === 'analysis' && activePage === 'overview');
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigate(tab.id)}
                aria-label={tab.label}
                className="flex items-center justify-center min-h-[44px] cursor-pointer"
              >
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center transition-all ${
                    isActive
                      ? 'bg-[#1673F9] text-[#FFD900] shadow-md scale-105'
                      : 'text-[#1673F9] hover:bg-[#1673F9]/10'
                  }`}
                >
                  {tab.icon}
                </div>
              </button>
            );
          })}
        </div>
      </nav>

      <BrandModal open={brandModalOpen} onClose={() => setBrandModalOpen(false)} />
    </div>
  );
};
