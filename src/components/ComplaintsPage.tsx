import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  Edit2,
  FileText,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useQare } from '../context/QareContext';
import {
  Complaint,
  ComplaintCategory,
  ComplaintStatus,
  PlatformSource,
  PriorityLevel,
} from '../types';
import { t } from '../utils/i18n';
import { PlatformBadgeIcon } from './Illustrations';

const PRIORITIES: PriorityLevel[] = ['Critical', 'High', 'Medium', 'Low'];
const STATUSES: ComplaintStatus[] = [
  'Complaint Detected',
  'Under Investigation',
  'In Progress',
  'Resolved',
  'Closed',
];
const SOURCES: PlatformSource[] = [
  'Instagram',
  'TikTok',
  'X (Twitter)',
  'Facebook',
  'Website',
  'Customer Service',
  'Other Manual Sources',
];
const CATEGORIES: ComplaintCategory[] = [
  'Customer Service',
  'Product Quality',
  'Delivery',
  'Payment',
  'Operational Issues',
  'Website or Application',
  'Other Complaints',
];

function getPriorityStyle(priority: PriorityLevel) {
  switch (priority) {
    case 'Critical':
      return 'bg-red-700 text-white';
    case 'High':
      return 'bg-rose-500 text-white';
    case 'Medium':
      return 'bg-amber-500 text-slate-950';
    case 'Low':
      return 'bg-sky-500 text-white';
  }
}

function getStatusTextColor(status: ComplaintStatus) {
  switch (status) {
    case 'Resolved':
    case 'Closed':
      return 'text-emerald-600 dark:text-emerald-400';
    case 'In Progress':
      return 'text-[#1673F9]';
    case 'Under Investigation':
      return 'text-amber-600 dark:text-amber-400';
    default:
      return 'text-rose-600 dark:text-rose-400';
  }
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: iso, time: '' };
  const date = d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const time = `${d.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })} WIB`;
  return { date, time };
}

export const ComplaintsPage: React.FC = () => {
  const {
    brands,
    activeBrand,
    complaints,
    selectedComplaintId,
    setSelectedComplaintId,
    addComplaint,
    updateComplaint,
    updateComplaintStatus,
    deleteComplaint,
    setActivePage,
    language,
    pushToast,
  } = useQare();

  // List filters
  const [search, setSearch] = useState('');
  const [filterBrand, setFilterBrand] = useState<string>(activeBrand?.id || 'active');
  const [filterPriority, setFilterPriority] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterPlatform, setFilterPlatform] = useState<string>('ALL');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  // Add/Edit Complaint Modal
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingComplaint, setEditingComplaint] = useState<Complaint | null>(null);
  const [fBrandId, setFBrandId] = useState<string>(activeBrand?.id || brands[0]?.id || '');
  const [fCustomer, setFCustomer] = useState('');
  const [fSource, setFSource] = useState<PlatformSource>('Instagram');
  const [fPriority, setFPriority] = useState<PriorityLevel>('High');
  const [fCategory, setFCategory] = useState<ComplaintCategory>('Customer Service');
  const [fKeyword, setFKeyword] = useState('');
  const [fDetails, setFDetails] = useState('');
  const [fAssigned, setFAssigned] = useState('');
  const [fNotes, setFNotes] = useState('');

  // Update Status Modal
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [nextStatus, setNextStatus] = useState<ComplaintStatus>('In Progress');
  const [statusNote, setStatusNote] = useState('');
  const [statusAssignee, setStatusAssignee] = useState('');
  const [showDetailMenu, setShowDetailMenu] = useState(false);

  const effectiveBrandId =
    filterBrand === 'active' ? activeBrand?.id || brands[0]?.id || '' : filterBrand;

  const filteredComplaints = useMemo(() => {
    const q = search.trim().toLowerCase();
    return complaints
      .filter((c) => {
        if (effectiveBrandId && effectiveBrandId !== 'ALL' && c.brandId !== effectiveBrandId) {
          return false;
        }
        if (filterPriority !== 'ALL' && c.priority !== filterPriority) return false;
        if (filterStatus !== 'ALL' && c.status !== filterStatus) return false;
        if (filterPlatform !== 'ALL' && c.source !== filterPlatform) return false;
        if (q) {
          const hit =
            c.customerName.toLowerCase().includes(q) ||
            c.keyword.toLowerCase().includes(q) ||
            c.details.toLowerCase().includes(q) ||
            c.category.toLowerCase().includes(q);
          if (!hit) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const diff = new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime();
        return sortOrder === 'newest' ? diff : -diff;
      });
  }, [
    complaints,
    effectiveBrandId,
    filterPriority,
    filterStatus,
    filterPlatform,
    search,
    sortOrder,
  ]);

  const selectedComplaint = useMemo(
    () => complaints.find((c) => c.id === selectedComplaintId) || null,
    [complaints, selectedComplaintId]
  );

  const openCreateModal = () => {
    setEditingComplaint(null);
    setFBrandId(
      effectiveBrandId && effectiveBrandId !== 'ALL'
        ? effectiveBrandId
        : activeBrand?.id || brands[0]?.id || ''
    );
    setFCustomer('');
    setFSource('Instagram');
    setFPriority('High');
    setFCategory('Customer Service');
    setFKeyword('');
    setFDetails('');
    setFAssigned('');
    setFNotes('');
    setShowFormModal(true);
  };

  const openEditModal = (cmp: Complaint) => {
    setEditingComplaint(cmp);
    setFBrandId(cmp.brandId);
    setFCustomer(cmp.customerName);
    setFSource(cmp.source);
    setFPriority(cmp.priority);
    setFCategory(cmp.category);
    setFKeyword(cmp.keyword);
    setFDetails(cmp.details);
    setFAssigned(cmp.assignedTo);
    setFNotes(cmp.followUpNotes);
    setShowDetailMenu(false);
    setShowFormModal(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const targetBrandId = fBrandId || activeBrand?.id || brands[0]?.id;
    if (!targetBrandId) {
      pushToast(
        'error',
        language === 'id' ? 'Buat brand terlebih dahulu.' : 'Create a brand first.'
      );
      return;
    }
    if (!fCustomer.trim() || !fKeyword.trim() || !fDetails.trim()) {
      pushToast(
        'error',
        language === 'id' ? 'Lengkapi detail keluhan.' : 'Please complete required fields.'
      );
      return;
    }

    if (editingComplaint) {
      updateComplaint(editingComplaint.id, {
        brandId: targetBrandId,
        customerName: fCustomer.trim(),
        source: fSource,
        priority: fPriority,
        category: fCategory,
        keyword: fKeyword.trim(),
        details: fDetails.trim(),
        assignedTo: fAssigned.trim(),
        followUpNotes: fNotes.trim(),
      });
    } else {
      const created = addComplaint({
        brandId: targetBrandId,
        customerName: fCustomer.trim(),
        source: fSource,
        priority: fPriority,
        category: fCategory,
        keyword: fKeyword.trim(),
        details: fDetails.trim(),
        status: 'Complaint Detected',
        assignedTo: fAssigned.trim(),
        followUpNotes: fNotes.trim(),
      });
      setSelectedComplaintId(created.id);
    }
    setShowFormModal(false);
  };

  const openStatusModal = (cmp: Complaint) => {
    const idx = STATUSES.indexOf(cmp.status);
    const defaultNext = idx >= 0 && idx < STATUSES.length - 1 ? STATUSES[idx + 1] : cmp.status;
    setNextStatus(defaultNext);
    setStatusNote('');
    setStatusAssignee(cmp.assignedTo);
    setShowStatusModal(true);
  };

  const handleConfirmStatusUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    updateComplaintStatus(
      selectedComplaint.id,
      nextStatus,
      statusNote,
      statusAssignee.trim()
    );
    setShowStatusModal(false);
  };

  // DETAIL VIEW matching PDF Page 5
  if (selectedComplaint) {
    const brandName =
      brands.find((b) => b.id === selectedComplaint.brandId)?.name || 'Brand';
    const dt = formatDateTime(selectedComplaint.reportedAt);

    return (
      <div className="min-h-screen pb-8">
        {/* Top Bar matching PDF Page 5 */}
        <header className="px-4 sm:px-8 pt-5 pb-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedComplaintId(null)}
            className="w-10 h-10 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-900 dark:text-white cursor-pointer"
            aria-label="Back to complaints list"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#1673F9]">
                {t(language, 'complaintDetail')}
              </h1>
              {selectedComplaint.isDemo && (
                <span className="text-[10px] font-extrabold text-amber-600 dark:text-amber-400">
                  DEMO
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {brandName} · {selectedComplaint.category}
            </p>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowDetailMenu((prev) => !prev)}
              className="w-10 h-10 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-200 cursor-pointer"
              aria-label="Complaint actions"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>
            {showDetailMenu && (
              <div className="absolute right-0 top-11 w-44 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-1.5 z-30">
                <button
                  type="button"
                  onClick={() => openEditModal(selectedComplaint)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>{language === 'id' ? 'Edit Keluhan' : 'Edit Complaint'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDetailMenu(false);
                    deleteComplaint(selectedComplaint.id);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{language === 'id' ? 'Hapus Keluhan' : 'Delete Complaint'}</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <div className="px-4 sm:px-8 max-w-3xl mx-auto space-y-6">
          {/* Customer & Priority Row matching PDF Page 5 */}
          <div className="flex items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
            <div className="flex items-center gap-3.5 min-w-0">
              <PlatformBadgeIcon
                source={selectedComplaint.source}
                className="w-14 h-14 sm:w-16 sm:h-16"
              />
              <div className="min-w-0">
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold mb-1 ${getPriorityStyle(
                    selectedComplaint.priority
                  )}`}
                >
                  {selectedComplaint.priority} Priority
                </span>
                <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white truncate">
                  {selectedComplaint.customerName}
                </div>
                <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  {selectedComplaint.source}
                </div>
              </div>
            </div>

            <div className="text-right border-l border-slate-300 dark:border-slate-700 pl-4 shrink-0">
              <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-mono-num">
                {dt.date}
              </div>
              <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-mono-num mt-0.5">
                {dt.time}
              </div>
            </div>
          </div>

          {/* Informasi Keluhan matching PDF Page 5 */}
          <section className="space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {t(language, 'complaintInfo')}
            </h2>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#EBF2FF] dark:bg-blue-950/50 text-[#1673F9] flex items-center justify-center shrink-0">
                  <Search className="w-6 h-6" />
                </div>
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {t(language, 'detectedKeyword')}
                </span>
              </div>
              <span className="px-3 py-1 rounded-full bg-rose-500 text-white text-xs font-bold">
                {selectedComplaint.keyword}
              </span>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#EBF2FF] dark:bg-blue-950/50 text-[#1673F9] flex items-center justify-center shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {t(language, 'detailKeluhan')}
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                  “{selectedComplaint.details}”
                </p>
              </div>
            </div>

            {/* Assigned Personnel & Follow-up Notes */}
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#EBF2FF] dark:bg-blue-950/50 text-[#1673F9] flex items-center justify-center shrink-0">
                <UserCheck className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {language === 'id' ? 'Penanggung Jawab & Catatan' : 'Assignee & Follow-Up Notes'}
                </div>
                <p className="text-xs font-semibold text-[#1673F9] mt-0.5">
                  {selectedComplaint.assignedTo ||
                    (language === 'id' ? 'Belum ditugaskan' : 'Unassigned')}
                </p>
                {selectedComplaint.followUpNotes && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {selectedComplaint.followUpNotes}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Primary Update Status Button matching PDF Page 5 */}
          <button
            type="button"
            onClick={() => openStatusModal(selectedComplaint)}
            className="w-full py-3.5 rounded-2xl bg-[#1673F9] hover:bg-[#0F5AD0] text-white font-extrabold text-sm sm:text-base shadow-md transition-colors cursor-pointer"
          >
            {t(language, 'updateStatus')}
          </button>

          {/* Status Timeline Card matching PDF Page 5 */}
          <section className="bg-[#EAF1FF] dark:bg-slate-900 border border-blue-100 dark:border-slate-800 rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {language === 'id' ? 'Timeline Penanganan' : 'Resolution Timeline'}
              </h3>
              <span className={`text-xs font-bold ${getStatusTextColor(selectedComplaint.status)}`}>
                {selectedComplaint.status}
              </span>
            </div>

            <div className="space-y-0">
              {selectedComplaint.timeline.map((entry, idx) => {
                const isLast = idx === selectedComplaint.timeline.length - 1;
                const entryDt = formatDateTime(entry.timestamp);
                return (
                  <div key={entry.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-6 h-6 rounded-full border-2 border-[#1673F9] shrink-0 ${
                          idx === 0 || isLast
                            ? 'bg-[#1673F9]'
                            : 'bg-white dark:bg-slate-900'
                        }`}
                      />
                      {!isLast && <div className="w-0.5 flex-1 bg-[#1673F9] my-1 min-h-[28px]" />}
                    </div>
                    <div className="pb-5 min-w-0 flex-1">
                      <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {entry.status}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 font-mono-num mt-0.5">
                        {entryDt.date} - {entryDt.time} · {entry.updatedBy}
                      </div>
                      {entry.note && (
                        <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                          {entry.note}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Update Status Modal */}
        {showStatusModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="bg-white dark:bg-slate-900 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {t(language, 'updateStatus')}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowStatusModal(false)}
                  className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleConfirmStatusUpdate} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    {language === 'id' ? 'Status Penanganan Baru' : 'New Response Status'}
                  </label>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value as ComplaintStatus)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    {language === 'id' ? 'Petugas Penanggung Jawab' : 'Assigned Personnel'}
                  </label>
                  <input
                    type="text"
                    value={statusAssignee}
                    onChange={(e) => setStatusAssignee(e.target.value)}
                    placeholder="e.g. Dina (CS Lead)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    {language === 'id' ? 'Catatan Tindak Lanjut' : 'Follow-Up Note'}
                  </label>
                  <textarea
                    rows={3}
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder={
                      language === 'id'
                        ? 'Catat langkah penanganan yang dilakukan...'
                        : 'Describe the action taken...'
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowStatusModal(false)}
                    className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {language === 'id' ? 'Batal' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#FFD900] hover:bg-[#F2CC00] text-slate-900 font-extrabold text-sm cursor-pointer"
                  >
                    {language === 'id' ? 'Simpan Status' : 'Save Status'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Reuse Edit Modal */}
        {showFormModal && renderFormModal()}
      </div>
    );
  }

  function renderFormModal() {
    return (
      <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
        <div className="bg-white dark:bg-slate-900 w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {editingComplaint
                ? language === 'id'
                  ? 'Edit Laporan Keluhan'
                  : 'Edit Complaint'
                : t(language, 'addComplaint')}
            </h3>
            <button
              type="button"
              onClick={() => setShowFormModal(false)}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSaveForm} className="p-6 overflow-y-auto space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Brand *
                </label>
                <select
                  value={fBrandId}
                  onChange={(e) => setFBrandId(e.target.value)}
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
                  {language === 'id' ? 'Nama Pelanggan' : 'Customer Name'} *
                </label>
                <input
                  type="text"
                  required
                  value={fCustomer}
                  onChange={(e) => setFCustomer(e.target.value)}
                  placeholder="e.g. Customer 12"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {language === 'id' ? 'Sumber' : 'Source'}
                </label>
                <select
                  value={fSource}
                  onChange={(e) => setFSource(e.target.value as PlatformSource)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  {SOURCES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Priority
                </label>
                <select
                  value={fPriority}
                  onChange={(e) => setFPriority(e.target.value as PriorityLevel)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {language === 'id' ? 'Kategori' : 'Category'}
                </label>
                <select
                  value={fCategory}
                  onChange={(e) => setFCategory(e.target.value as ComplaintCategory)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Keyword *
                </label>
                <input
                  type="text"
                  required
                  value={fKeyword}
                  onChange={(e) => setFKeyword(e.target.value)}
                  placeholder="e.g. Pelayanan Lambat"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {language === 'id' ? 'Penanggung Jawab' : 'Assigned Personnel'}
                </label>
                <input
                  type="text"
                  value={fAssigned}
                  onChange={(e) => setFAssigned(e.target.value)}
                  placeholder="e.g. Dina (CS Lead)"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {language === 'id' ? 'Detail Keluhan' : 'Complaint Details'} *
              </label>
              <textarea
                rows={3}
                required
                value={fDetails}
                onChange={(e) => setFDetails(e.target.value)}
                placeholder={
                  language === 'id'
                    ? 'Jelaskan isi keluhan pelanggan...'
                    : 'Describe the customer complaint...'
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {language === 'id' ? 'Catatan Tindak Lanjut' : 'Follow-Up Notes'}
              </label>
              <input
                type="text"
                value={fNotes}
                onChange={(e) => setFNotes(e.target.value)}
                placeholder={
                  language === 'id'
                    ? 'Langkah awal atau catatan internal...'
                    : 'Initial action or internal notes...'
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {language === 'id' ? 'Batal' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#FFD900] hover:bg-[#F2CC00] text-slate-900 font-extrabold text-sm cursor-pointer"
              >
                {editingComplaint
                  ? language === 'id'
                    ? 'Simpan Perubahan'
                    : 'Save Changes'
                  : language === 'id'
                    ? 'Simpan Keluhan'
                    : 'Log Complaint'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // LIST VIEW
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
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1673F9]">
            {t(language, 'complaintsBrand')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {filteredComplaints.length}{' '}
            {language === 'id' ? 'laporan keluhan' : 'complaint records'}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-3.5 py-2 rounded-xl bg-[#FFD900] hover:bg-[#F2CC00] text-slate-900 text-xs font-extrabold flex items-center gap-1 shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">{t(language, 'addComplaint')}</span>
        </button>
      </header>

      <div className="px-4 sm:px-8 space-y-4">
        {/* Search & Filters */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  language === 'id'
                    ? 'Cari nama pelanggan, kata kunci, detail keluhan...'
                    : 'Search customer, keyword, or complaint details...'
                }
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#1673F9]"
              />
            </div>

            <button
              type="button"
              onClick={() => setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-[#1673F9]" />
              <span>
                {sortOrder === 'newest'
                  ? language === 'id'
                    ? 'Terbaru'
                    : 'Newest'
                  : language === 'id'
                    ? 'Terlama'
                    : 'Oldest'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            <select
              value={filterBrand}
              onChange={(e) => setFilterBrand(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium"
            >
              <option value="active">
                {activeBrand ? `${activeBrand.name} (Active)` : 'Active Brand'}
              </option>
              <option value="ALL">{language === 'id' ? 'Semua Brand' : 'All Brands'}</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>

            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium"
            >
              <option value="ALL">All Priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium"
            >
              <option value="ALL">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={filterPlatform}
              onChange={(e) => setFilterPlatform(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium"
            >
              <option value="ALL">All Platforms</option>
              {SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Complaints List */}
        {filteredComplaints.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-8 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
              {language === 'id'
                ? 'Tidak ada keluhan yang ditemukan.'
                : 'No complaints match your filters.'}
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="px-4 py-2 rounded-xl bg-[#FFD900] text-slate-900 text-xs font-extrabold cursor-pointer"
            >
              + {t(language, 'addComplaint')}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredComplaints.map((cmp) => {
              const dt = formatDateTime(cmp.reportedAt);
              const brandName = brands.find((b) => b.id === cmp.brandId)?.name || 'Brand';
              return (
                <div
                  key={cmp.id}
                  onClick={() => setSelectedComplaintId(cmp.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      setSelectedComplaintId(cmp.id);
                    }
                  }}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#1673F9] rounded-2xl p-4 shadow-xs hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <PlatformBadgeIcon source={cmp.source} className="w-12 h-12" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${getPriorityStyle(
                              cmp.priority
                            )}`}
                          >
                            {cmp.priority}
                          </span>
                          <span className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                            {cmp.customerName}
                          </span>
                          <span className="text-xs text-slate-400">·</span>
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                            {brandName}
                          </span>
                          {cmp.isDemo && (
                            <span className="text-[10px] font-extrabold text-amber-600 dark:text-amber-400">
                              DEMO
                            </span>
                          )}
                        </div>

                        <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 line-clamp-2">
                          “{cmp.details}”
                        </p>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs">
                          <span className="font-bold text-rose-600 dark:text-rose-400">
                            {cmp.keyword}
                          </span>
                          <span className="text-slate-400">·</span>
                          <span className={`font-bold ${getStatusTextColor(cmp.status)}`}>
                            {cmp.status}
                          </span>
                          {cmp.assignedTo && (
                            <>
                              <span className="text-slate-400">·</span>
                              <span className="text-slate-500 dark:text-slate-400">
                                PIC: {cmp.assignedTo}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono-num">
                        {dt.date}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono-num">{dt.time}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showFormModal && renderFormModal()}
    </div>
  );
};
