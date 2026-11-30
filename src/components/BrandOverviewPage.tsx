import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MessageSquareWarning,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useQare } from '../context/QareContext';
import { calculateSentimentBreakdown } from '../utils/analysis';
import { t } from '../utils/i18n';
import { ReputationBarComparison, SentimentComboChart } from './Charts';

export const BrandOverviewPage: React.FC = () => {
  const {
    brands,
    activeBrand,
    activeBrandMonitoring,
    activeBrandComplaints,
    monitoringRecords,
    setActivePage,
    language,
  } = useQare();

  const [period, setPeriod] = useState<'7d' | '30d' | 'all'>('all');

  const periodMonitoring = useMemo(() => {
    if (period === 'all') return activeBrandMonitoring;
    const days = period === '7d' ? 7 : 30;
    const dates = activeBrandMonitoring.map((r) => new Date(r.date).getTime()).filter((n) => !Number.isNaN(n));
    const anchor = dates.length > 0 ? Math.max(...dates) : Date.now();
    const cutoff = anchor - days * 86400000;
    return activeBrandMonitoring.filter((r) => new Date(r.date).getTime() >= cutoff);
  }, [activeBrandMonitoring, period]);

  const breakdown = useMemo(
    () => calculateSentimentBreakdown(periodMonitoring),
    [periodMonitoring]
  );

  const resolvedComplaints = useMemo(
    () =>
      activeBrandComplaints.filter(
        (c) => c.status === 'Resolved' || c.status === 'Closed'
      ).length,
    [activeBrandComplaints]
  );
  const unresolvedComplaints = activeBrandComplaints.length - resolvedComplaints;
  const resolutionRate =
    activeBrandComplaints.length > 0
      ? Math.round((resolvedComplaints / activeBrandComplaints.length) * 100)
      : 100;

  // Brand reputation indicator: positive % vs negative %
  const reputationScore =
    breakdown.total > 0
      ? Math.max(0, Math.min(100, Math.round(breakdown.positivePct + breakdown.neutralPct * 0.5)))
      : 0;

  const brandComparison = useMemo(() => {
    return brands.map((b) => {
      const bRecords = monitoringRecords.filter((m) => m.brandId === b.id);
      const bStat = calculateSentimentBreakdown(bRecords);
      return {
        name: b.name,
        positivePct: bStat.positivePct,
        negativePct: bStat.negativePct,
        neutralPct: bStat.neutralPct,
        total: bStat.total,
      };
    });
  }, [brands, monitoringRecords]);

  const hasDemo =
    activeBrandMonitoring.some((m) => m.isDemo) ||
    activeBrandComplaints.some((c) => c.isDemo);

  return (
    <div className="min-h-screen pb-8">
      <header className="px-4 sm:px-8 pt-5 pb-4 flex items-center justify-between gap-3">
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
              {t(language, 'brandOverview')}
            </h1>
            {hasDemo && (
              <span className="text-[10px] font-extrabold text-amber-600 dark:text-amber-400">
                DEMO
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {activeBrand ? `${activeBrand.name} · ${activeBrand.industry}` : 'All Brands'}
          </p>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-xl p-1 text-xs font-bold">
          {(['7d', '30d', 'all'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                period === p
                  ? 'bg-[#1673F9] text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {p === 'all' ? (language === 'id' ? 'Semua' : 'All') : p.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      <div className="px-4 sm:px-8 space-y-6">
        {/* Reputation Hero Banner */}
        <div className="bg-[#1673F9] text-white rounded-3xl p-5 sm:p-7 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#FFD900] text-[#1673F9] text-xs font-extrabold">
              {reputationScore >= 60 ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4 text-rose-600" />
              )}
              <span>
                {reputationScore >= 70
                  ? language === 'id'
                    ? 'Reputasi Brand Sehat'
                    : 'Healthy Brand Reputation'
                  : reputationScore >= 45
                    ? language === 'id'
                      ? 'Perlu Perhatian'
                      : 'Needs Attention'
                    : language === 'id'
                      ? 'Risiko Krisis Tinggi'
                      : 'Elevated Crisis Risk'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold">
              {activeBrand?.name || 'Brand Summary'}
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 max-w-md">
              {language === 'id'
                ? `Berdasarkan ${breakdown.total} catatan monitoring dan ${activeBrandComplaints.length} laporan keluhan.`
                : `Calculated from ${breakdown.total} monitoring records and ${activeBrandComplaints.length} complaint cases.`}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <div className="text-xs text-blue-100 font-semibold">
              {language === 'id' ? 'Indeks Sentimen Positif' : 'Reputation Index'}
            </div>
            <div className="text-5xl font-extrabold font-mono-num text-[#FFD900]">
              {reputationScore}%
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t(language, 'totalMention')}
            </div>
            <div className="text-3xl font-extrabold font-mono-num text-slate-900 dark:text-white mt-1.5">
              {breakdown.total}
            </div>
            <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1 font-mono-num">
              {breakdown.positivePct}% Pos · {breakdown.negativePct}% Neg
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t(language, 'totalComplaints')}
            </div>
            <div className="text-3xl font-extrabold font-mono-num text-slate-900 dark:text-white mt-1.5 flex items-center gap-2">
              <span>{activeBrandComplaints.length}</span>
              <MessageSquareWarning className="w-5 h-5 text-[#1673F9]" />
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {language === 'id' ? 'Total kasus tercatat' : 'Total logged cases'}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t(language, 'unresolved')}
            </div>
            <div className="text-3xl font-extrabold font-mono-num text-rose-600 dark:text-rose-400 mt-1.5 flex items-center gap-2">
              <span>{unresolvedComplaints}</span>
              <Clock className="w-5 h-5" />
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {language === 'id' ? 'Perlu tindak lanjut' : 'Awaiting resolution'}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t(language, 'resolved')}
            </div>
            <div className="text-3xl font-extrabold font-mono-num text-emerald-600 dark:text-emerald-400 mt-1.5 flex items-center gap-2">
              <span>{resolvedComplaints}</span>
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="text-xs text-emerald-600 font-semibold mt-1 font-mono-num">
              {resolutionRate}% {language === 'id' ? 'terselesaikan' : 'resolved rate'}
            </div>
          </div>
        </div>

        {/* Trend & Multi-Brand Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-3">
              {language === 'id' ? 'Tren Reputasi & Sentimen' : 'Brand Reputation Trend'}
            </h3>
            <SentimentComboChart
              records={periodMonitoring}
              positiveLabel={t(language, 'positive')}
              negativeLabel={t(language, 'negative')}
              totalLabel={t(language, 'totalMention')}
            />
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {language === 'id' ? 'Perbandingan Performa Brand' : 'Cross-Brand Comparison'}
              </h3>
              <span className="text-xs text-slate-400">{brands.length} brands</span>
            </div>
            {brandComparison.length === 0 ? (
              <p className="text-xs text-slate-500">
                {language === 'id' ? 'Belum ada brand untuk dibandingkan.' : 'No brands to compare.'}
              </p>
            ) : (
              <ReputationBarComparison items={brandComparison} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
