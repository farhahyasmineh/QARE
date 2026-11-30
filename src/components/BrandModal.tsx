import React, { useState } from 'react';
import { Building2, Edit2, Plus, Trash2, X, Check } from 'lucide-react';
import { useQare } from '../context/QareContext';
import { Brand, IndustryType } from '../types';

const INDUSTRIES: IndustryType[] = [
  'Food and Beverage',
  'Beauty and Skincare',
  'Fashion',
  'Technology',
  'Hospitality',
  'Retail',
  'Education',
  'Small and Medium Enterprises',
  'Service Companies',
  'Other Industries',
];

const BRAND_COLORS = ['#1673F9', '#0EA5E9', '#10B981', '#F59E0B', '#EC4899', '#6366F1'];

export const BrandModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const {
    brands,
    activeBrand,
    setActiveBrandId,
    addBrand,
    updateBrand,
    deleteBrand,
    language,
    monitoringRecords,
    complaints,
  } = useQare();

  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState<IndustryType>('Food and Beverage');
  const [description, setDescription] = useState('');
  const [accentColor, setAccentColor] = useState('#1673F9');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (!open) return null;

  const openCreate = () => {
    setEditingBrand(null);
    setName('');
    setIndustry('Food and Beverage');
    setDescription('');
    setAccentColor('#1673F9');
    setShowForm(true);
  };

  const openEdit = (brand: Brand) => {
    setEditingBrand(brand);
    setName(brand.name);
    setIndustry(brand.industry);
    setDescription(brand.description);
    setAccentColor(brand.accentColor);
    setShowForm(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editingBrand) {
      updateBrand(editingBrand.id, {
        name: name.trim(),
        industry,
        description: description.trim(),
        accentColor,
      });
    } else {
      addBrand({
        name: name.trim(),
        industry,
        description: description.trim(),
        accentColor,
      });
    }
    setShowForm(false);
    setEditingBrand(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white dark:bg-slate-900 w-full sm:max-w-xl rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[88vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Building2 className="w-5 h-5 text-[#1673F9]" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {language === 'id' ? 'Manajemen Multi-Brand' : 'Multi-Brand Management'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          {showForm ? (
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  {language === 'id' ? 'Nama Brand' : 'Brand Name'} *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Kopi Nusantara"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#1673F9]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  {language === 'id' ? 'Kategori Industri' : 'Industry'}
                </label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value as IndustryType)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#1673F9]"
                >
                  {INDUSTRIES.map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  {language === 'id' ? 'Deskripsi Singkat' : 'Short Description'}
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    language === 'id'
                      ? 'Produk atau layanan utama brand ini...'
                      : 'Core products or services of this brand...'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#1673F9]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                  {language === 'id' ? 'Warna Identitas' : 'Brand Color'}
                </label>
                <div className="flex items-center gap-2.5">
                  {BRAND_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setAccentColor(c)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-transform ${
                        accentColor === c ? 'scale-110 ring-2 ring-offset-2 ring-[#1673F9]' : ''
                      }`}
                      style={{ backgroundColor: c }}
                      aria-label={`Color ${c}`}
                    >
                      {accentColor === c && <Check className="w-4 h-4 text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {language === 'id' ? 'Batal' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-bold bg-[#1673F9] text-white hover:bg-[#0F5AD0] cursor-pointer"
                >
                  {editingBrand
                    ? language === 'id'
                      ? 'Simpan Perubahan'
                      : 'Save Changes'
                    : language === 'id'
                      ? 'Simpan Brand'
                      : 'Create Brand'}
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {language === 'id'
                    ? 'Setiap brand memiliki data monitoring, keluhan, dan analisis yang terpisah.'
                    : 'Each brand maintains isolated monitoring records, complaints, and analysis.'}
                </p>
                <button
                  type="button"
                  onClick={openCreate}
                  className="px-3.5 py-2 rounded-xl bg-[#FFD900] hover:bg-[#F2CC00] text-slate-900 text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{language === 'id' ? 'Tambah Brand' : 'Add Brand'}</span>
                </button>
              </div>

              {brands.length === 0 ? (
                <div className="text-center py-8 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
                    {language === 'id'
                      ? 'Belum ada brand terdaftar.'
                      : 'No brands registered yet.'}
                  </p>
                  <button
                    type="button"
                    onClick={openCreate}
                    className="px-4 py-2 rounded-xl bg-[#1673F9] text-white text-sm font-semibold cursor-pointer"
                  >
                    {language === 'id' ? 'Daftarkan Brand Pertama' : 'Add Your First Brand'}
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {brands.map((brand) => {
                    const isActive = activeBrand?.id === brand.id;
                    const mCount = monitoringRecords.filter((m) => m.brandId === brand.id).length;
                    const cCount = complaints.filter((c) => c.brandId === brand.id).length;
                    return (
                      <div
                        key={brand.id}
                        className={`p-4 rounded-2xl border transition-colors ${
                          isActive
                            ? 'border-[#1673F9] bg-blue-50/60 dark:bg-blue-950/30'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveBrandId(brand.id);
                              onClose();
                            }}
                            className="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer"
                          >
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
                              style={{ backgroundColor: brand.accentColor }}
                            >
                              {brand.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-sm text-slate-900 dark:text-white truncate">
                                  {brand.name}
                                </span>
                                {brand.isDemo && (
                                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                                    DEMO
                                  </span>
                                )}
                                {isActive && (
                                  <span className="text-[11px] font-bold text-[#1673F9]">
                                    · {language === 'id' ? 'Aktif' : 'Active'}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                {brand.industry} · {mCount} mentions · {cCount} complaints
                              </p>
                            </div>
                          </button>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEdit(brand)}
                              className="p-2 rounded-lg text-slate-500 hover:text-[#1673F9] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                              aria-label={`Edit ${brand.name}`}
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            {confirmDeleteId === brand.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    deleteBrand(brand.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="px-2 py-1 rounded-md bg-rose-600 text-white text-xs font-bold cursor-pointer"
                                >
                                  {language === 'id' ? 'Hapus' : 'Delete'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1 rounded-md bg-slate-200 dark:bg-slate-700 text-xs font-medium cursor-pointer"
                                >
                                  {language === 'id' ? 'Batal' : 'No'}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(brand.id)}
                                className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                                aria-label={`Delete ${brand.name}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
