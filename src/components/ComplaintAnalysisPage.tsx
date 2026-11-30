import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  Globe,
  Info,
  MoreHorizontal,
  Package,
  Settings,
  Users,
} from 'lucide-react';
import { useQare } from '../context/QareContext';
import { ComplaintCategory } from '../types';
import { analyzeComplaints, PossibleCauseEstimate } from '../utils/analysis';
import { t } from '../utils/i18n';

const CauseIcon: React.FC<{ type: PossibleCauseEstimate['iconType'] }> = ({ type }) => {
  switch (type) {
    case 'staff':
      return <Users className="w-7 h-7 text-[#1673F9]" />;
    case 'clock':
      return <Clock className="w-7 h-7 text-[#1673F9]" />;
    case 'box':
      return <Package className="w-7 h-7 text-[#1673F9]" />;
    case 'card':
      return <CreditCard className="w-7 h-7 text-[#1673F9]" />;
    case 'globe':
      return <Globe className="w-7 h-7 text-[#1673F9]" />;
    default:
      return <Settings className="w-7 h-7 text-[#1673F9]" />;
  }
};

export const ComplaintAnalysisPage: React.FC = () => {
  const { activeBrand, activeBrandComplaints, setActivePage, language } = useQare();
  const [selectedCategory, setSelectedCategory] = useState<ComplaintCategory | null>(null);

  const analysis = useMemo(
    () => analyzeComplaints(activeBrandComplaints),
    [activeBrandComplaints]
  );

  const activeCategoryAnalysis = useMemo(() => {
    if (!analysis.categories.length) return null;
    if (selectedCategory) {
      return (
        analysis.categories.find((c) => c.category === selectedCategory) ||
        analysis.dominant
      );
    }
    return analysis.dominant;
  }, [analysis, selectedCategory]);

  const hasDemo = activeBrandComplaints.some((c) => c.isDemo);

  return (
    <div className="min-h-screen pb-8">
      {/* Header matching PDF Page 4 */}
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
              {t(language, 'analysisTitle')}
            </h1>
            {hasDemo && (
              <span className="text-[10px] font-extrabold text-amber-600 dark:text-amber-400">
                DEMO
              </span>
            )}
          </div>
          {activeBrand && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {activeBrand.name} · {analysis.totalComplaints}{' '}
              {language === 'id' ? 'keluhan dianalisis' : 'complaints analyzed'}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setActivePage('complaints')}
          className="w-10 h-10 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-200 cursor-pointer"
          aria-label="Go to complaints list"
          title={language === 'id' ? 'Lihat Daftar Keluhan' : 'View Complaints List'}
        >
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </header>

      <div className="px-4 sm:px-8 space-y-6">
        {!activeCategoryAnalysis ? (
          <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-3xl p-8 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
              {language === 'id'
                ? 'Belum ada data keluhan untuk dianalisis pada brand ini.'
                : 'No complaint records available to analyze for this brand yet.'}
            </p>
            <button
              type="button"
              onClick={() => setActivePage('complaints')}
              className="px-5 py-2.5 rounded-xl bg-[#FFD900] text-slate-900 font-extrabold text-sm cursor-pointer"
            >
              {t(language, 'addComplaint')}
            </button>
          </div>
        ) : (
          <>
            {/* Dominant Complaint Card matching PDF Page 4 */}
            <div className="bg-[#EFEFEF] dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-5 shadow-sm flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-500 flex items-center justify-center shrink-0">
                <Settings className="w-8 h-8" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {activeCategoryAnalysis.category === analysis.dominant?.category
                    ? language === 'id'
                      ? 'Keluhan Paling Dominan'
                      : 'Most Dominant Complaint'
                    : language === 'id'
                      ? 'Kategori Terpilih'
                      : 'Selected Category'}
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white truncate">
                  {activeCategoryAnalysis.category}
                </h2>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 font-mono-num">
                  {activeCategoryAnalysis.percentage}% {t(language, 'ofTotalComplaints')} (
                  {activeCategoryAnalysis.count}/{analysis.totalComplaints})
                </p>
              </div>
            </div>

            {/* Category Selector Tabs for Multi-Category Inspection */}
            <div>
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
                {language === 'id'
                  ? 'Distribusi Kategori Keluhan'
                  : 'Complaint Category Breakdown'}
              </div>
              <div className="flex flex-wrap gap-2">
                {analysis.categories.map((cat) => {
                  const isActive = cat.category === activeCategoryAnalysis.category;
                  return (
                    <button
                      key={cat.category}
                      type="button"
                      onClick={() => setSelectedCategory(cat.category)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#1673F9] text-white shadow-sm'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-[#1673F9]'
                      }`}
                    >
                      {cat.category} · <span className="font-mono-num">{cat.percentage}%</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Possible Causes Section matching PDF Page 4 */}
              <section className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {t(language, 'possibleCauses')}
                  </h3>
                </div>

                <div className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-blue-50 dark:bg-slate-900 border border-blue-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                  <Info className="w-4 h-4 text-[#1673F9] shrink-0 mt-0.5" />
                  <span>{t(language, 'possibleCausesDisclaimer')}</span>
                </div>

                <div className="space-y-3">
                  {activeCategoryAnalysis.possibleCauses.map((cause) => (
                    <div
                      key={cause.id}
                      className="flex items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-3.5 shadow-xs"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-14 h-14 rounded-2xl bg-[#EBF2FF] dark:bg-blue-950/50 flex items-center justify-center shrink-0">
                          <CauseIcon type={cause.iconType} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {language === 'id' ? cause.titleId : cause.titleEn}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                            {language === 'id' ? cause.descId : cause.descEn}
                          </p>
                        </div>
                      </div>
                      <span className="px-3.5 py-1.5 rounded-full bg-[#EBF2FF] dark:bg-blue-950/60 text-slate-900 dark:text-blue-200 font-extrabold text-sm font-mono-num shrink-0">
                        {cause.percentage}%
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Recommended Improvements & Top Keywords matching PDF Page 4 */}
              <section className="space-y-4">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {t(language, 'recommendedImprovements')}
                </h3>

                <div className="bg-[#EAF6F1] dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900 rounded-2xl p-5 space-y-4">
                  {(language === 'id'
                    ? activeCategoryAnalysis.recommendationsId
                    : activeCategoryAnalysis.recommendationsEn
                  ).map((rec, idx) => (
                    <div key={idx} className="flex items-start gap-3.5">
                      <CheckCircle2 className="w-7 h-7 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">
                        {rec}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Frequently Occurring Complaint Keywords */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white mb-3">
                    {language === 'id'
                      ? 'Kata Kunci Keluhan yang Sering Muncul'
                      : 'Frequently Occurring Complaint Keywords'}
                  </h4>
                  <div className="space-y-2">
                    {analysis.topKeywords.map((kw) => (
                      <div
                        key={kw.keyword}
                        className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-none"
                      >
                        <span className="font-bold text-rose-600 dark:text-rose-400">
                          {kw.keyword}
                        </span>
                        <span className="font-mono-num text-slate-600 dark:text-slate-300">
                          {kw.count} {language === 'id' ? 'laporan' : 'reports'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
