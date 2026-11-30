import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  AtSign,
  Filter,
  Frown,
  Info,
  Meh,
  MoreHorizontal,
  Plus,
  Smile,
  Trash2,
  X,
} from 'lucide-react';
import { useQare } from '../context/QareContext';
import {
  ComplaintCategory,
  MonitoringRecord,
  PlatformSource,
  Sentiment,
} from '../types';
import {
  calculateSentimentBreakdown,
  extractTrendingKeywords,
  suggestSentimentFromText,
} from '../utils/analysis';
import { t } from '../utils/i18n';
import { SentimentComboChart } from './Charts';
import { PlatformBadgeIcon } from './Illustrations';

const SOURCES: PlatformSource[] = [
  'Instagram',
  'TikTok',
  'X (Twitter)',
  'Facebook',
  'Website',
  'Customer Service',
  'Other Manual Sources',
];

const CATEGORIES: (ComplaintCategory | 'General Praise' | 'Brand Discussion')[] = [
  'General Praise',
  'Brand Discussion',
  'Customer Service',
  'Product Quality',
  'Delivery',
  'Payment',
  'Operational Issues',
  'Website or Application',
  'Other Complaints',
];

export const BrandMonitoringPage: React.FC = () => {
  const {
    brands,
    activeBrand,
    setActiveBrandId,
    monitoringRecords,
    addMonitoringRecord,
    deleteMonitoringRecord,
    addComplaint,
    setActivePage,
    setSelectedComplaintId,
    language,
    pushToast,
  } = useQare();

  // Filters
  const [filterBrandId, setFilterBrandId] = useState<string>(activeBrand?.id || 'active');
  const [filterSource, setFilterSource] = useState<string>('ALL');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [filterDateFrom, setFilterDateFrom] = useState<string>('');
  const [filterDateTo, setFilterDateTo] = useState<string>('');
  const [selectedKeywordFilter, setSelectedKeywordFilter] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Manual Entry Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [formBrandId, setFormBrandId] = useState<string>(activeBrand?.id || brands[0]?.id || '');
  const [formSource, setFormSource] = useState<PlatformSource>('Instagram');
  const [formDate, setFormDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [formReporter, setFormReporter] = useState<string>('');
  const [formContent, setFormContent] = useState<string>('');
  const [formKeyword, setFormKeyword] = useState<string>('');
  const [formCategory, setFormCategory] = useState<
    ComplaintCategory | 'General Praise' | 'Brand Discussion'
  >('Customer Service');
  const [formSentiment, setFormSentiment] = useState<Sentiment>('Negative');
  const [manualSentimentOverride, setManualSentimentOverride] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const effectiveBrandId =
    filterBrandId === 'active' ? activeBrand?.id || brands[0]?.id || '' : filterBrandId;

  const filteredRecords = useMemo(() => {
    return monitoringRecords.filter((r) => {
      if (effectiveBrandId && effectiveBrandId !== 'ALL' && r.brandId !== effectiveBrandId) {
        return false;
      }
      if (filterSource !== 'ALL' && r.source !== filterSource) return false;
      if (filterCategory !== 'ALL' && r.category !== filterCategory) return false;
      if (filterDateFrom && r.date < filterDateFrom) return false;
      if (filterDateTo && r.date > filterDateTo) return false;
      if (
        selectedKeywordFilter &&
        r.keyword.replace(/^#/, '').toLowerCase() !==
          selectedKeywordFilter.replace(/^#/, '').toLowerCase()
      ) {
        return false;
      }
      return true;
    });
  }, [
    monitoringRecords,
    effectiveBrandId,
    filterSource,
    filterCategory,
    filterDateFrom,
    filterDateTo,
    selectedKeywordFilter,
  ]);

  const breakdown = useMemo(
    () => calculateSentimentBreakdown(filteredRecords),
    [filteredRecords]
  );

  const trendingKeywords = useMemo(
    () => extractTrendingKeywords(filteredRecords, 9),
    [filteredRecords]
  );

  const hasDemoInView = filteredRecords.some((r) => r.isDemo);

  const handleContentOrKeywordChange = (nextContent: string, nextKeyword: string) => {
    setFormContent(nextContent);
    setFormKeyword(nextKeyword);
    if (!manualSentimentOverride) {
      const suggestion = suggestSentimentFromText(nextContent, nextKeyword);
      setFormSentiment(suggestion);
    }
  };

  const handleOpenAddModal = () => {
    setFormBrandId(
      effectiveBrandId && effectiveBrandId !== 'ALL'
        ? effectiveBrandId
        : activeBrand?.id || brands[0]?.id || ''
    );
    setFormDate(new Date().toISOString().slice(0, 10));
    setFormReporter('');
    setFormContent('');
    setFormKeyword('');
    setFormSentiment('Neutral');
    setManualSentimentOverride(false);
    setShowAddModal(true);
  };

  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const targetBrandId = formBrandId || activeBrand?.id || brands[0]?.id;
    if (!targetBrandId) {
      pushToast(
        'error',
        language === 'id'
          ? 'Buat brand terlebih dahulu sebelum menambah catatan.'
          : 'Please create a brand before adding a monitoring record.'
      );
      return;
    }
    if (!formContent.trim() || !formKeyword.trim()) {
      pushToast(
        'error',
        language === 'id'
          ? 'Konten laporan dan kata kunci wajib diisi.'
          : 'Report content and keyword are required.'
      );
      return;
    }

    addMonitoringRecord({
      brandId: targetBrandId,
      source: formSource,
      date: formDate,
      reporter: formReporter.trim() || 'Anonymous',
      content: formContent.trim(),
      keyword: formKeyword.trim().replace(/^#/, ''),
      category: formCategory,
      sentiment: formSentiment,
    });
    setShowAddModal(false);
  };

  const handleEscalateToComplaint = (record: MonitoringRecord) => {
    const complaintCat: ComplaintCategory =
      record.category === 'General Praise' || record.category === 'Brand Discussion'
        ? 'Other Complaints'
        : record.category;

    const created = addComplaint({
      brandId: record.brandId,
      customerName: record.reporter || 'Customer',
      source: record.source,
      priority: 'High',
      keyword: record.keyword,
      category: complaintCat,
      details: record.content,
      status: 'Complaint Detected',
      assignedTo: '',
      followUpNotes:
        language === 'id'
          ? 'Dieskalasi dari catatan Monitoring Brand.'
          : 'Escalated from Brand Monitoring record.',
    });
    setSelectedComplaintId(created.id);
    setActivePage('complaints');
  };

  const exportCsv = () => {
    const headers = ['Date', 'Brand', 'Source', 'Reporter', 'Keyword', 'Category', 'Sentiment', 'Content'];
    const rows = filteredRecords.map((r) => {
      const bName = brands.find((b) => b.id === r.brandId)?.name || r.brandId;
      return [r.date, bName, r.source, r.reporter, r.keyword, r.category, r.sentiment, r.content]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'qare_monitoring_export.csv';
    a.click();
    URL.revokeObjectURL(url);
    setShowMoreMenu(false);
  };

  return (
    <div className="min-h-screen">
      {/* Top Bar matching PDF Page 3 */}
      <header className="px-4 sm:px-8 pt-5 pb-4 bg-white dark:bg-slate-950">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActivePage('home')}
            className="w-10 h-10 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-900 dark:text-white cursor-pointer"
            aria-label="Back to home"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#1673F9]">
                {t(language, 'monitoringBrand')}
              </h1>
              {hasDemoInView && (
                <span className="text-[10px] font-extrabold text-amber-600 dark:text-amber-400">
                  DEMO
                </span>
              )}
            </div>
            <p className="text-xs font-semibold text-[#1673F9]/85 mt-0.5">
              {t(language, 'monitoringSubtitle')}
            </p>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowMoreMenu((prev) => !prev)}
              className="w-10 h-10 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-200 cursor-pointer"
              aria-label="More options"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>
            {showMoreMenu && (
              <div className="absolute right-0 top-11 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-1.5 z-30">
                <button
                  type="button"
                  onClick={() => {
                    setShowMoreMenu(false);
                    handleOpenAddModal();
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  + {t(language, 'addMonitoringRecord')}
                </button>
                <button
                  type="button"
                  onClick={exportCsv}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Export CSV ({filteredRecords.length})
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Blue Dashboard Panel matching PDF Page 3 */}
      <div className="bg-[#1673F9] rounded-t-[28px] sm:rounded-3xl sm:mx-6 px-4 sm:px-6 py-6 space-y-5 shadow-md">
        {/* 4 Stat Cards (2x2 mobile, 4-col desktop) matching PDF Page 3 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Total Mention */}
          <div className="bg-[#EFEFEF] dark:bg-slate-900 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
            <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t(language, 'totalMention')}
            </span>
            <div className="flex items-center justify-between gap-2 mt-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white font-mono-num">
                  {breakdown.total.toLocaleString('id-ID')}
                </span>
                <span className="text-[11px] font-bold text-[#1673F9] font-mono-num">
                  100%
                </span>
              </div>
              <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-950/60 text-[#1673F9] flex items-center justify-center shrink-0">
                <AtSign className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Positive */}
          <div className="bg-[#EFEFEF] dark:bg-slate-900 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
            <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t(language, 'positive')}
            </span>
            <div className="flex items-center justify-between gap-2 mt-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white font-mono-num">
                  {breakdown.positivePct}%
                </span>
                <span className="text-[11px] font-bold text-emerald-600 font-mono-num">
                  ({breakdown.positiveCount})
                </span>
              </div>
              <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                <Smile className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Negative */}
          <div className="bg-[#EFEFEF] dark:bg-slate-900 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
            <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t(language, 'negative')}
            </span>
            <div className="flex items-center justify-between gap-2 mt-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white font-mono-num">
                  {breakdown.negativePct}%
                </span>
                <span className="text-[11px] font-bold text-rose-600 font-mono-num">
                  ({breakdown.negativeCount})
                </span>
              </div>
              <div className="w-8 h-8 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0">
                <Frown className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Neutral */}
          <div className="bg-[#EFEFEF] dark:bg-slate-900 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
            <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t(language, 'neutral')}
            </span>
            <div className="flex items-center justify-between gap-2 mt-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white font-mono-num">
                  {breakdown.neutralPct}%
                </span>
                <span className="text-[11px] font-bold text-slate-500 font-mono-num">
                  ({breakdown.neutralCount})
                </span>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-400 text-white flex items-center justify-center shrink-0">
                <Meh className="w-5 h-5" />
              </div>
            </div>
          </div>
        </div>

        {/* Chart + Trending Keywords Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Combo Chart Card matching PDF Page 3 */}
          <div className="lg:col-span-2 bg-[#EFEFEF] dark:bg-slate-900 rounded-2xl p-4 sm:p-5 shadow-sm">
            <SentimentComboChart
              records={filteredRecords}
              positiveLabel={t(language, 'positive')}
              negativeLabel={t(language, 'negative')}
              totalLabel={t(language, 'totalMention')}
            />
          </div>

          {/* Trending Keyword Card matching PDF Page 3 */}
          <div className="bg-[#EFEFEF] dark:bg-slate-900 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {t(language, 'trendingKeyword')}
                </h2>
                {selectedKeywordFilter && (
                  <button
                    type="button"
                    onClick={() => setSelectedKeywordFilter(null)}
                    className="text-xs font-semibold text-[#1673F9] hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
              {trendingKeywords.length === 0 ? (
                <p className="text-xs text-slate-500">
                  {language === 'id' ? 'Belum ada kata kunci.' : 'No keywords recorded yet.'}
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {trendingKeywords.map((kw) => {
                    const isSelected =
                      selectedKeywordFilter?.toLowerCase() === kw.keyword.toLowerCase();
                    const colorCls =
                      kw.dominantSentiment === 'Positive'
                        ? 'bg-emerald-500 text-white'
                        : kw.dominantSentiment === 'Negative'
                          ? 'bg-rose-500 text-white'
                          : 'bg-amber-500 text-white';

                    return (
                      <button
                        key={kw.keyword}
                        type="button"
                        onClick={() =>
                          setSelectedKeywordFilter(isSelected ? null : kw.keyword)
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${colorCls} ${
                          isSelected ? 'ring-2 ring-slate-900 dark:ring-white scale-105' : 'opacity-95 hover:opacity-100'
                        }`}
                      >
                        #{kw.keyword} ({kw.count})
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleOpenAddModal}
              className="mt-4 w-full py-2.5 px-4 rounded-xl bg-[#FFD900] hover:bg-[#F2CC00] text-slate-900 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t(language, 'addMonitoringRecord')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filters, Transparency Disclaimer & Records List */}
      <div className="px-4 sm:px-8 py-6 space-y-4">
        {/* Manual Entry / API Disclosure Notice */}
        <div className="flex items-start gap-2.5 px-4 py-3 rounded-2xl bg-blue-50 dark:bg-slate-900 border border-blue-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
          <Info className="w-4 h-4 text-[#1673F9] shrink-0 mt-0.5" />
          <span>{t(language, 'manualSourceDisclaimer')}</span>
        </div>

        {/* Filter Bar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#1673F9]" />
              <span className="text-sm font-bold">
                {language === 'id' ? 'Filter & Catatan Monitoring' : 'Filters & Monitoring Log'}
              </span>
              <span className="text-xs font-mono-num text-slate-500">
                ({filteredRecords.length})
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowFilters((prev) => !prev)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold cursor-pointer"
              >
                {showFilters
                  ? language === 'id'
                    ? 'Sembunyikan Filter'
                    : 'Hide Filters'
                  : language === 'id'
                    ? 'Tampilkan Filter'
                    : 'Show Filters'}
              </button>
              <button
                type="button"
                onClick={handleOpenAddModal}
                className="px-3.5 py-1.5 rounded-xl bg-[#1673F9] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{language === 'id' ? 'Tambah' : 'Add'}</span>
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Brand
                </label>
                <select
                  value={filterBrandId}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFilterBrandId(val);
                    if (val !== 'ALL' && val !== 'active') setActiveBrandId(val);
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  <option value="active">
                    {activeBrand ? `${activeBrand.name} (Active)` : 'Active Brand'}
                  </option>
                  <option value="ALL">
                    {language === 'id' ? 'Semua Brand' : 'All Brands'}
                  </option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  {language === 'id' ? 'Sumber Informasi' : 'Source'}
                </label>
                <select
                  value={filterSource}
                  onChange={(e) => setFilterSource(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  <option value="ALL">All Sources</option>
                  {SOURCES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  {language === 'id' ? 'Kategori' : 'Category'}
                </label>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  <option value="ALL">All Categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  {language === 'id' ? 'Dari Tanggal' : 'From Date'}
                </label>
                <input
                  type="date"
                  value={filterDateFrom}
                  onChange={(e) => setFilterDateFrom(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  {language === 'id' ? 'Sampai Tanggal' : 'To Date'}
                </label>
                <input
                  type="date"
                  value={filterDateTo}
                  onChange={(e) => setFilterDateTo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>
            </div>
          )}
        </div>

        {/* Monitoring Records Feed */}
        {filteredRecords.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-8 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
              {language === 'id'
                ? 'Belum ada catatan monitoring yang sesuai filter.'
                : 'No monitoring records match the current filters.'}
            </p>
            <button
              type="button"
              onClick={handleOpenAddModal}
              className="px-4 py-2 rounded-xl bg-[#FFD900] text-slate-900 text-xs font-extrabold cursor-pointer"
            >
              + {t(language, 'addMonitoringRecord')}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredRecords.map((record) => {
              const brandName =
                brands.find((b) => b.id === record.brandId)?.name || 'Brand';
              const sentColor =
                record.sentiment === 'Positive'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : record.sentiment === 'Negative'
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-500 dark:text-slate-400';

              return (
                <div
                  key={record.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <PlatformBadgeIcon source={record.source} className="w-10 h-10" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {record.reporter}
                        </span>
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {brandName}
                        </span>
                        <span className="text-slate-400">·</span>
                        <span className="font-mono-num text-slate-500">{record.date}</span>
                        {record.isDemo && (
                          <span className="text-[10px] font-extrabold text-amber-600 dark:text-amber-400">
                            DEMO
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-slate-800 dark:text-slate-200 mt-1">
                        {record.content}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs">
                        <span className={`font-bold ${sentColor}`}>
                          {record.sentiment}
                        </span>
                        <span className="text-slate-400">·</span>
                        <span className="font-semibold text-[#1673F9]">
                          #{record.keyword}
                        </span>
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {record.category}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    {record.sentiment === 'Negative' && (
                      <button
                        type="button"
                        onClick={() => handleEscalateToComplaint(record)}
                        className="px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
                        title={
                          language === 'id'
                            ? 'Jadikan Keluhan'
                            : 'Escalate to Complaint'
                        }
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>{language === 'id' ? 'Keluhan' : 'Escalate'}</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteMonitoringRecord(record.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      aria-label="Delete record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Manual Monitoring Record Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white dark:bg-slate-900 w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {t(language, 'addMonitoringRecord')}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRecord} className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Brand *
                  </label>
                  <select
                    value={formBrandId}
                    onChange={(e) => setFormBrandId(e.target.value)}
                    required
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {language === 'id' ? 'Platform / Sumber' : 'Platform / Source'} *
                  </label>
                  <select
                    value={formSource}
                    onChange={(e) => setFormSource(e.target.value as PlatformSource)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    {SOURCES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {language === 'id' ? 'Tanggal Laporan' : 'Report Date'} *
                  </label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {language === 'id' ? 'Pelapor (Opsional)' : 'Reporter (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={formReporter}
                    onChange={(e) => setFormReporter(e.target.value)}
                    placeholder="@username / Customer"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {language === 'id' ? 'Isi Komentar / Laporan' : 'Comment / Report Content'} *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formContent}
                  onChange={(e) => handleContentOrKeywordChange(e.target.value, formKeyword)}
                  placeholder={
                    language === 'id'
                      ? 'Tuliskan komentar atau laporan pelanggan...'
                      : 'Enter customer comment or brand mention...'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Keyword *
                  </label>
                  <input
                    type="text"
                    required
                    value={formKeyword}
                    onChange={(e) => handleContentOrKeywordChange(formContent, e.target.value)}
                    placeholder="e.g. PelayananLambat"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {language === 'id' ? 'Kategori' : 'Category'}
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) =>
                      setFormCategory(
                        e.target.value as
                          | ComplaintCategory
                          | 'General Praise'
                          | 'Brand Discussion'
                      )
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Sentiment *
                  </label>
                  {!manualSentimentOverride && (formContent || formKeyword) && (
                    <span className="text-[11px] font-semibold text-[#1673F9]">
                      {language === 'id' ? 'Saran kata kunci' : 'Suggested from keywords'}: {formSentiment}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(['Positive', 'Negative', 'Neutral'] as Sentiment[]).map((sent) => {
                    const selected = formSentiment === sent;
                    const activeCls =
                      sent === 'Positive'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : sent === 'Negative'
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-slate-700 text-white border-slate-700';

                    return (
                      <button
                        key={sent}
                        type="button"
                        onClick={() => {
                          setFormSentiment(sent);
                          setManualSentimentOverride(true);
                        }}
                        className={`py-2.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                          selected
                            ? activeCls
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {sent}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {language === 'id' ? 'Batal' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#FFD900] hover:bg-[#F2CC00] text-slate-900 font-extrabold text-sm cursor-pointer"
                >
                  {language === 'id' ? 'Simpan Catatan' : 'Save Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
