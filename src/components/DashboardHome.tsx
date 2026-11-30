import React, { useMemo, useState } from 'react';
import {
  ArrowUp,
  Bell,
  Building2,
  ChevronRight,
  Menu,
  Plus,
  Search,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { useQare } from '../context/QareContext';
import { calculateSentimentBreakdown } from '../utils/analysis';
import { t } from '../utils/i18n';
import {
  CategoryAnalysisIcon,
  CategoryComplaintIcon,
  CategoryMonitorIcon,
  CategoryOverviewIcon,
  UserAvatar,
} from './Illustrations';

export const DashboardHome: React.FC<{
  onOpenDrawer: () => void;
  onOpenBrandModal: () => void;
}> = ({ onOpenDrawer, onOpenBrandModal }) => {
  const {
    currentUser,
    brands,
    activeBrand,
    setActiveBrandId,
    activeBrandMonitoring,
    activeBrandComplaints,
    monitoringRecords,
    complaints,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    setActivePage,
    setSelectedComplaintId,
    language,
  } = useQare();

  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const breakdown = useMemo(
    () => calculateSentimentBreakdown(activeBrandMonitoring),
    [activeBrandMonitoring]
  );

  const resolvedCount = useMemo(
    () =>
      activeBrandComplaints.filter(
        (c) => c.status === 'Resolved' || c.status === 'Closed'
      ).length,
    [activeBrandComplaints]
  );

  const resolutionRate =
    activeBrandComplaints.length > 0
      ? Math.round((resolvedCount / activeBrandComplaints.length) * 100)
      : 100;

  // Dynamic slides for the Brand Monitoring Overview card matching PDF Page 2
  const slides = useMemo(() => {
    const isDemo = Boolean(activeBrand?.isDemo || activeBrandMonitoring.some((m) => m.isDemo));
    return [
      {
        title: t(language, 'brandOverview'),
        badge1: language === 'id' ? 'POSITIF!' : 'GROWTH!',
        badge2: activeBrand ? activeBrand.name.toUpperCase() : 'BRAND',
        value: `${breakdown.positivePct}%`,
        sub:
          language === 'id'
            ? `${breakdown.total} total mention · ${breakdown.negativePct}% negatif · ${breakdown.neutralPct}% netral`
            : `${breakdown.total} total mentions · ${breakdown.negativePct}% negative · ${breakdown.neutralPct}% neutral`,
        positiveTrend: breakdown.positivePct >= 50,
        isDemo,
      },
      {
        title: language === 'id' ? 'Tingkat Penyelesaian' : 'Resolution Rate',
        badge1: language === 'id' ? 'RESPON!' : 'RESOLVED!',
        badge2: `${resolvedCount}/${activeBrandComplaints.length}`,
        value: `${resolutionRate}%`,
        sub:
          language === 'id'
            ? `${activeBrandComplaints.length - resolvedCount} keluhan masih aktif ditangani`
            : `${activeBrandComplaints.length - resolvedCount} complaints still active`,
        positiveTrend: resolutionRate >= 50,
        isDemo,
      },
      {
        title: language === 'id' ? 'Total Mention Brand' : 'Total Brand Mentions',
        badge1: language === 'id' ? 'AKTIF!' : 'TRACKED!',
        badge2: activeBrand?.industry || 'MULTI-CHANNEL',
        value: `${breakdown.total}`,
        sub:
          language === 'id'
            ? `${breakdown.positiveCount} positif · ${breakdown.negativeCount} negatif · ${breakdown.neutralCount} netral`
            : `${breakdown.positiveCount} positive · ${breakdown.negativeCount} negative · ${breakdown.neutralCount} neutral`,
        positiveTrend: breakdown.positiveCount >= breakdown.negativeCount,
        isDemo,
      },
    ];
  }, [
    activeBrand,
    activeBrandMonitoring,
    activeBrandComplaints,
    breakdown,
    resolvedCount,
    resolutionRate,
    language,
  ]);

  const currentSlide = slides[slideIndex] || slides[0];

  // Global search across brands, complaints, and monitoring keywords
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;

    const matchedBrands = brands.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.industry.toLowerCase().includes(q)
    );
    const matchedMonitoring = monitoringRecords
      .filter(
        (m) =>
          m.keyword.toLowerCase().includes(q) ||
          m.content.toLowerCase().includes(q) ||
          m.source.toLowerCase().includes(q)
      )
      .slice(0, 5);
    const matchedComplaints = complaints
      .filter(
        (c) =>
          c.keyword.toLowerCase().includes(q) ||
          c.details.toLowerCase().includes(q) ||
          c.customerName.toLowerCase().includes(q)
      )
      .slice(0, 5);

    return { matchedBrands, matchedMonitoring, matchedComplaints };
  }, [searchQuery, brands, monitoringRecords, complaints]);

  return (
    <div className="min-h-screen">
      {/* Top Blue Rounded Header matching PDF Page 2 */}
      <header className="bg-[#1673F9] text-white rounded-b-[32px] px-5 pt-6 pb-7 sm:px-8 shadow-md">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <button
              type="button"
              onClick={() => setActivePage('profile')}
              className="shrink-0 cursor-pointer"
              aria-label="Open profile"
            >
              <UserAvatar
                name={currentUser?.fullName || 'User'}
                avatarId={currentUser?.avatarId}
                sizeClass="w-12 h-12 sm:w-14 sm:h-14 text-base sm:text-lg"
              />
            </button>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-semibold text-blue-100">
                {t(language, 'welcome')}
              </p>
              <h1 className="text-lg sm:text-xl font-extrabold truncate">
                {currentUser?.fullName || 'User'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 relative">
            {/* Active Brand Quick Pill on mobile/tablet */}
            <button
              type="button"
              onClick={onOpenBrandModal}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold transition-colors cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span className="max-w-[130px] truncate">
                {activeBrand ? activeBrand.name : t(language, 'addBrand')}
              </span>
            </button>

            {/* Notification Bell */}
            <button
              type="button"
              onClick={() => setShowNotifications((prev) => !prev)}
              className="relative w-10 h-10 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-6 h-6 fill-white text-white" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#FFD900] text-slate-900 text-[10px] font-extrabold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Hamburger Menu */}
            <button
              type="button"
              onClick={onOpenDrawer}
              className="lg:hidden w-10 h-10 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Notification Popover */}
            {showNotifications && (
              <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 z-50 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-sm font-bold">
                    {language === 'id' ? 'Notifikasi Keluhan Prioritas' : 'Priority Alerts'}
                  </span>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-semibold text-[#1673F9] hover:underline cursor-pointer"
                      >
                        {language === 'id' ? 'Tandai dibaca' : 'Mark all read'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {notifications.length === 0 ? (
                    <p className="p-4 text-xs text-slate-500 text-center">
                      {language === 'id'
                        ? 'Tidak ada keluhan prioritas tinggi yang aktif.'
                        : 'No active high-priority alerts.'}
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          if (n.brandId) setActiveBrandId(n.brandId);
                          setShowNotifications(false);
                          setActivePage(n.targetPage);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer ${
                          !n.read ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''
                        }`}
                      >
                        <div className="text-xs font-bold text-rose-600 dark:text-rose-400">
                          {n.title}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                          {n.message}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Search Bar matching PDF Page 2 */}
        <div className="mt-5 relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t(language, 'searchPlaceholder')}
            className="w-full bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 rounded-2xl pl-5 pr-12 py-3.5 text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-[#FFD900]"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            <Search className="w-5 h-5 text-[#1673F9] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="px-5 py-6 sm:px-8 space-y-6">
        {/* Live Search Results Panel */}
        {searchResults && (
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {language === 'id' ? 'Hasil Pencarian' : 'Search Results'} ({searchQuery})
              </h2>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs font-semibold text-[#1673F9] hover:underline cursor-pointer"
              >
                {language === 'id' ? 'Tutup' : 'Close'}
              </button>
            </div>

            {searchResults.matchedBrands.length === 0 &&
            searchResults.matchedMonitoring.length === 0 &&
            searchResults.matchedComplaints.length === 0 ? (
              <p className="text-sm text-slate-500">
                {language === 'id'
                  ? 'Tidak ditemukan brand, keluhan, atau kata kunci yang cocok.'
                  : 'No matching brands, complaints, or keywords found.'}
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 mb-2">Brands</h3>
                  <div className="space-y-1.5">
                    {searchResults.matchedBrands.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setActiveBrandId(b.id);
                          setSearchQuery('');
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-xs font-semibold cursor-pointer"
                      >
                        {b.name} · {b.industry}
                      </button>
                    ))}
                    {searchResults.matchedBrands.length === 0 && (
                      <p className="text-xs text-slate-400">-</p>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-slate-400 mb-2">Monitoring Mentions</h3>
                  <div className="space-y-1.5">
                    {searchResults.matchedMonitoring.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setActiveBrandId(m.brandId);
                          setActivePage('monitoring');
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-xs cursor-pointer"
                      >
                        <div className="font-bold text-[#1673F9]">#{m.keyword}</div>
                        <div className="truncate text-slate-600 dark:text-slate-300">{m.content}</div>
                      </button>
                    ))}
                    {searchResults.matchedMonitoring.length === 0 && (
                      <p className="text-xs text-slate-400">-</p>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-slate-400 mb-2">Complaints</h3>
                  <div className="space-y-1.5">
                    {searchResults.matchedComplaints.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setActiveBrandId(c.brandId);
                          setSelectedComplaintId(c.id);
                          setActivePage('complaints');
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-xs cursor-pointer"
                      >
                        <div className="font-bold text-rose-600">{c.keyword}</div>
                        <div className="truncate text-slate-600 dark:text-slate-300">{c.details}</div>
                      </button>
                    ))}
                    {searchResults.matchedComplaints.length === 0 && (
                      <p className="text-xs text-slate-400">-</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Active Brand Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0"
              style={{ backgroundColor: activeBrand?.accentColor || '#1673F9' }}
            >
              {activeBrand ? activeBrand.name.slice(0, 2).toUpperCase() : '+'}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {activeBrand
                    ? activeBrand.name
                    : language === 'id'
                      ? 'Belum Ada Brand Dipilih'
                      : 'No Brand Selected'}
                </span>
                {activeBrand?.isDemo && (
                  <span className="text-[10px] font-extrabold text-amber-600 dark:text-amber-400">
                    DEMO
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {activeBrand
                  ? `${activeBrand.industry} · ${breakdown.total} mentions · ${activeBrandComplaints.length} complaints`
                  : language === 'id'
                    ? 'Tambahkan brand pertama Anda untuk mulai memantau.'
                    : 'Register your first brand to start monitoring.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenBrandModal}
            className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-xs font-bold text-[#1673F9] flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            {brands.length > 0 ? <Building2 className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{brands.length > 0 ? t(language, 'manageBrands') : t(language, 'addBrand')}</span>
          </button>
        </div>

        {/* Categories Header matching PDF Page 2 */}
        <div>
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {t(language, 'categories')}
            </h2>
            <button
              type="button"
              onClick={() => setShowAllCategories((prev) => !prev)}
              className="text-sm font-bold text-slate-700 dark:text-slate-300 hover:text-[#1673F9] cursor-pointer"
            >
              {showAllCategories
                ? language === 'id'
                  ? 'Ringkas'
                  : 'Compact'
                : t(language, 'showAll')}
            </button>
          </div>

          {/* 4 Main Category Cards matching PDF Page 2 */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            <button
              type="button"
              onClick={() => setActivePage('monitoring')}
              className="group bg-[#EFEFEF] dark:bg-slate-900 border border-transparent dark:border-slate-800 hover:border-[#1673F9] rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-all text-left flex flex-col justify-between min-h-[126px] cursor-pointer"
            >
              <span className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                {t(language, 'monitoringBrand')}
              </span>
              <div className="flex items-end justify-between mt-3">
                <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                  {breakdown.total} logs
                </span>
                <CategoryMonitorIcon className="w-10 h-10 group-hover:scale-105 transition-transform" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActivePage('complaints')}
              className="group bg-[#EFEFEF] dark:bg-slate-900 border border-transparent dark:border-slate-800 hover:border-[#1673F9] rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-all text-left flex flex-col justify-between min-h-[126px] cursor-pointer"
            >
              <span className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                {t(language, 'complaintsBrand')}
              </span>
              <div className="flex items-end justify-between mt-3">
                <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                  {activeBrandComplaints.length} cases
                </span>
                <CategoryComplaintIcon className="w-10 h-10 group-hover:scale-105 transition-transform" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActivePage('analysis')}
              className="group bg-[#EFEFEF] dark:bg-slate-900 border border-transparent dark:border-slate-800 hover:border-[#1673F9] rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-all text-left flex flex-col justify-between min-h-[126px] cursor-pointer"
            >
              <span className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                {t(language, 'analysis')}
              </span>
              <div className="flex items-end justify-between mt-3">
                <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                  {language === 'id' ? 'Akar masalah' : 'Root causes'}
                </span>
                <CategoryAnalysisIcon className="w-10 h-10 group-hover:scale-105 transition-transform" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActivePage('overview')}
              className="group bg-[#EFEFEF] dark:bg-slate-900 border border-transparent dark:border-slate-800 hover:border-[#1673F9] rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-all text-left flex flex-col justify-between min-h-[126px] cursor-pointer"
            >
              <span className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                {t(language, 'brandOverview')}
              </span>
              <div className="flex items-end justify-between mt-3">
                <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                  {breakdown.positivePct}% pos
                </span>
                <CategoryOverviewIcon className="w-10 h-10 group-hover:scale-105 transition-transform" />
              </div>
            </button>
          </div>

          {showAllCategories && (
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onOpenBrandModal}
                className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#1673F9] cursor-pointer"
              >
                <div className="text-left">
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {t(language, 'manageBrands')}
                  </div>
                  <div className="text-xs text-slate-500">
                    {brands.length} {language === 'id' ? 'brand terdaftar' : 'registered brands'}
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => setActivePage('profile')}
                className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#1673F9] cursor-pointer"
              >
                <div className="text-left">
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {t(language, 'profile')} & {t(language, 'generalSettings')}
                  </div>
                  <div className="text-xs text-slate-500">
                    {language === 'id' ? 'Tema, bahasa, akun & data demo' : 'Theme, language, account & demo data'}
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400" />
              </button>
            </div>
          )}
        </div>

        {/* Brand Monitoring Overview Highlight Carousel Card matching PDF Page 2 */}
        <div className="relative pt-2">
          <div className="relative bg-white dark:bg-slate-900 border-2 border-slate-800 dark:border-slate-700 rounded-3xl p-5 sm:p-7 shadow-[0_6px_0_0_rgba(15,23,42,0.12)]">
            {/* Scalloped Yellow Starburst Badge on Top Right matching PDF Page 2 */}
            <div
              className="absolute -top-4 -right-2 sm:-top-5 sm:-right-3 w-16 h-16 sm:w-20 sm:h-20 bg-[#FFD900] rounded-full border-4 border-white dark:border-slate-900 shadow-md flex items-center justify-center"
              aria-hidden="true"
            >
              {currentSlide.positiveTrend ? (
                <ArrowUp className="w-8 h-8 text-[#1673F9] stroke-[3]" />
              ) : (
                <TrendingDown className="w-8 h-8 text-rose-600 stroke-[2.5]" />
              )}
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pr-10">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#1673F9] leading-tight">
                    {currentSlide.title}
                  </h3>
                  {currentSlide.isDemo && (
                    <span className="text-[11px] font-extrabold text-amber-600 dark:text-amber-400">
                      DEMO
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-[#FFD900] text-[#1673F9] font-extrabold text-xs sm:text-sm">
                    <TrendingUp className="w-3.5 h-3.5" />
                    {currentSlide.badge1}
                  </span>
                  <span className="inline-flex items-center px-3 py-1 rounded-xl bg-[#FFD900] text-[#1673F9] font-extrabold text-xs sm:text-sm max-w-[200px] truncate">
                    {currentSlide.badge2}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium">
                  {currentSlide.sub}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActivePage('overview')}
                className="text-left md:text-right cursor-pointer group"
              >
                <div className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-[#1673F9] font-mono-num tracking-tight group-hover:scale-[1.02] transition-transform">
                  {currentSlide.value}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1673F9] mt-1 group-hover:underline">
                  {language === 'id' ? 'Lihat ringkasan lengkap' : 'View full overview'}
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </button>
            </div>
          </div>

          {/* Pagination Dots matching PDF Page 2 */}
          <div className="flex items-center justify-center gap-2 mt-4">
            {slides.map((s, idx) => (
              <button
                key={s.title}
                type="button"
                onClick={() => setSlideIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  slideIndex === idx
                    ? 'w-6 bg-[#0F172A] dark:bg-[#FFD900]'
                    : 'w-2.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
