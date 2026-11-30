import React, { useState } from 'react';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Database,
  FileText,
  KeyRound,
  Languages,
  LogOut,
  Pencil,
  RotateCcw,
  Share2,
  ShieldCheck,
  Smartphone,
  SunMoon,
  Trash2,
  X,
} from 'lucide-react';
import { useQare } from '../context/QareContext';
import { t } from '../utils/i18n';
import { AVATAR_PRESETS, UserAvatar } from './Illustrations';

export const ProfileSettingsPage: React.FC<{ onOpenBrandModal: () => void }> = ({
  onOpenBrandModal,
}) => {
  const {
    currentUser,
    theme,
    toggleTheme,
    language,
    setLanguage,
    setActivePage,
    updateProfile,
    changePassword,
    logout,
    hasDemoData,
    removeDemoData,
    restoreDemoData,
    pushToast,
  } = useQare();

  // Modals
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [languageModalOpen, setLanguageModalOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<'about' | 'terms' | 'privacy' | null>(null);

  // Edit Profile form
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [role, setRole] = useState(currentUser?.role || '');
  const [avatarId, setAvatarId] = useState(currentUser?.avatarId || 'avatar-1');

  // Change Password form
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passError, setPassError] = useState<string | null>(null);

  const openEditProfile = () => {
    setFullName(currentUser?.fullName || '');
    setEmail(currentUser?.email || '');
    setRole(currentUser?.role || '');
    setAvatarId(currentUser?.avatarId || 'avatar-1');
    setEditProfileOpen(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    updateProfile({
      fullName: fullName.trim(),
      email: email.trim(),
      role: role.trim() || 'Brand Manager',
      avatarId,
    });
    setEditProfileOpen(false);
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError(null);
    if (newPass !== confirmPass) {
      setPassError(
        language === 'id'
          ? 'Konfirmasi password baru tidak cocok.'
          : 'New password confirmation does not match.'
      );
      return;
    }
    const res = await changePassword(currPass, newPass);
    if (!res.ok) {
      setPassError(res.error || 'Error');
      return;
    }
    setCurrPass('');
    setNewPass('');
    setConfirmPass('');
    setPasswordModalOpen(false);
  };

  const handleShare = async () => {
    const shareData = {
      title: 'QARE — Brand Monitoring & Crisis Management',
      text: 'Monitor brand sentiment, analyze complaint causes, and track resolution with QARE.',
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      pushToast(
        'success',
        language === 'id'
          ? 'Tautan aplikasi QARE disalin ke clipboard!'
          : 'QARE app link copied to clipboard!'
      );
    } catch {
      pushToast(
        'info',
        language === 'id'
          ? 'Bagikan URL preview browser Anda untuk mengakses QARE.'
          : 'Share your browser preview URL to access QARE.'
      );
    }
  };

  return (
    <div className="min-h-screen pb-8">
      {/* Blue Header matching PDF Page 6 */}
      <header className="bg-[#1673F9] text-white px-4 sm:px-8 py-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setActivePage('home')}
          className="w-10 h-10 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer"
          aria-label="Back to home"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg sm:text-xl font-extrabold">{t(language, 'profile')}</h1>
        <div className="w-10" />
      </header>

      {/* Avatar & Identity Card matching PDF Page 6 */}
      <div className="bg-white dark:bg-slate-900 px-6 py-7 flex flex-col items-center text-center border-b border-slate-100 dark:border-slate-800">
        <div className="relative">
          <UserAvatar
            name={currentUser?.fullName || 'User'}
            avatarId={currentUser?.avatarId}
            sizeClass="w-24 h-24 text-2xl"
          />
          <button
            type="button"
            onClick={openEditProfile}
            className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#1673F9] text-white border-2 border-white dark:border-slate-900 flex items-center justify-center shadow-md hover:bg-[#0F5AD0] cursor-pointer"
            aria-label={t(language, 'editProfile')}
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        </div>

        <h2 className="mt-3 text-xl font-extrabold text-slate-900 dark:text-white">
          {currentUser?.fullName || 'User'}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {currentUser?.email || ''}
        </p>
        <p className="text-xs font-semibold text-[#1673F9] mt-1">
          @{currentUser?.username} · {currentUser?.role}
        </p>

        <button
          type="button"
          onClick={openEditProfile}
          className="mt-3 px-4 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-xs font-bold text-[#1673F9] cursor-pointer"
        >
          {t(language, 'editProfile')}
        </button>
      </div>

      {/* General Settings Section matching PDF Page 6 */}
      <div className="bg-[#EFEFEF] dark:bg-slate-900/70 px-5 sm:px-8 py-2.5 text-sm font-semibold text-slate-500 dark:text-slate-400">
        {t(language, 'generalSettings')}
      </div>

      <div className="bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
        {/* Mode Dark & Light */}
        <div className="px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <SunMoon className="w-6 h-6 text-slate-800 dark:text-slate-200" />
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {t(language, 'mode')}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t(language, 'darkAndLight')} ({theme === 'dark' ? 'Dark' : 'Light'})
              </div>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={theme === 'dark'}
            onClick={toggleTheme}
            className={`w-13 h-7 rounded-full p-1 transition-colors flex items-center cursor-pointer ${
              theme === 'dark'
                ? 'bg-[#1673F9] justify-end'
                : 'bg-slate-300 dark:bg-slate-700 justify-start'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
          </button>
        </div>

        {/* Change Password */}
        <button
          type="button"
          onClick={() => {
            setPassError(null);
            setPasswordModalOpen(true);
          }}
          className="w-full px-5 sm:px-8 py-4 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-left cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <KeyRound className="w-6 h-6 text-slate-800 dark:text-slate-200" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {t(language, 'changePassword')}
            </span>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </button>

        {/* Language */}
        <button
          type="button"
          onClick={() => setLanguageModalOpen(true)}
          className="w-full px-5 sm:px-8 py-4 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-left cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <Languages className="w-6 h-6 text-slate-800 dark:text-slate-200" />
            <div>
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                {t(language, 'language')}
              </span>
              <span className="ml-2 text-xs font-semibold text-[#1673F9]">
                {language === 'id' ? 'Bahasa Indonesia' : 'English'}
              </span>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </button>

        {/* Multi-Brand Management */}
        <button
          type="button"
          onClick={onOpenBrandModal}
          className="w-full px-5 sm:px-8 py-4 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-left cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <Building2 className="w-6 h-6 text-slate-800 dark:text-slate-200" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {t(language, 'manageBrands')}
            </span>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </button>

        {/* Demo Data Controls */}
        <div className="px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Database className="w-6 h-6 text-slate-800 dark:text-slate-200" />
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {language === 'id' ? 'Data Demonstrasi (DEMO)' : 'Demonstration Data (DEMO)'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {hasDemoData
                  ? language === 'id'
                    ? 'Data demo aktif terpasang di localStorage'
                    : 'Sample DEMO records are currently loaded'
                  : language === 'id'
                    ? 'Data demo telah dihapus'
                    : 'DEMO records have been cleared'}
              </div>
            </div>
          </div>

          {hasDemoData ? (
            <button
              type="button"
              onClick={removeDemoData}
              className="px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t(language, 'removeDemoData')}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={restoreDemoData}
              className="px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-[#1673F9] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t(language, 'restoreDemoData')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Information Section matching PDF Page 6 */}
      <div className="bg-[#EFEFEF] dark:bg-slate-900/70 px-5 sm:px-8 py-2.5 text-sm font-semibold text-slate-500 dark:text-slate-400">
        {t(language, 'information')}
      </div>

      <div className="bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
        <button
          type="button"
          onClick={() => setInfoModal('about')}
          className="w-full px-5 sm:px-8 py-4 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-left cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <Smartphone className="w-6 h-6 text-slate-800 dark:text-slate-200" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {t(language, 'aboutApp')}
            </span>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={() => setInfoModal('terms')}
          className="w-full px-5 sm:px-8 py-4 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-left cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <FileText className="w-6 h-6 text-slate-800 dark:text-slate-200" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {t(language, 'terms')}
            </span>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={() => setInfoModal('privacy')}
          className="w-full px-5 sm:px-8 py-4 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-left cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <ShieldCheck className="w-6 h-6 text-slate-800 dark:text-slate-200" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {t(language, 'privacy')}
            </span>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="w-full px-5 sm:px-8 py-4 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-left cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <Share2 className="w-6 h-6 text-slate-800 dark:text-slate-200" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {t(language, 'shareApp')}
            </span>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={logout}
          className="w-full px-5 sm:px-8 py-4 flex items-center justify-between gap-4 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-left cursor-pointer"
        >
          <div className="flex items-center gap-4 text-rose-600 dark:text-rose-400">
            <LogOut className="w-6 h-6" />
            <span className="text-sm font-extrabold">{t(language, 'logout')}</span>
          </div>
          <ChevronRight className="w-5 h-5 text-rose-400" />
        </button>
      </div>

      {/* Edit Profile Modal */}
      {editProfileOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white dark:bg-slate-900 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-extrabold">{t(language, 'editProfile')}</h3>
              <button
                type="button"
                onClick={() => setEditProfileOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  Avatar Style
                </label>
                <div className="flex items-center gap-3">
                  {AVATAR_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setAvatarId(preset.id)}
                      className={`rounded-full p-0.5 cursor-pointer ${
                        avatarId === preset.id ? 'ring-2 ring-[#1673F9]' : ''
                      }`}
                    >
                      <UserAvatar
                        name={fullName || 'U'}
                        avatarId={preset.id}
                        sizeClass="w-11 h-11 text-sm"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t(language, 'fullName')}
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t(language, 'email')}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {language === 'id' ? 'Peran / Jabatan' : 'Role'}
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditProfileOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  {language === 'id' ? 'Batal' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#FFD900] text-slate-900 text-sm font-extrabold cursor-pointer"
                >
                  {language === 'id' ? 'Simpan' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {passwordModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white dark:bg-slate-900 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-extrabold">{t(language, 'changePassword')}</h3>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSavePassword} className="p-6 space-y-4">
              {passError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 text-xs font-semibold">
                  {passError}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {language === 'id' ? 'Password Saat Ini' : 'Current Password'}
                </label>
                <input
                  type="password"
                  required
                  value={currPass}
                  onChange={(e) => setCurrPass(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {language === 'id' ? 'Password Baru' : 'New Password'}
                </label>
                <input
                  type="password"
                  required
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t(language, 'confirmPassword')}
                </label>
                <input
                  type="password"
                  required
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  {language === 'id' ? 'Batal' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#1673F9] text-white text-sm font-bold cursor-pointer"
                >
                  {language === 'id' ? 'Perbarui Password' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Language Modal */}
      {languageModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white dark:bg-slate-900 w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-extrabold">{t(language, 'language')}</h3>
              <button
                type="button"
                onClick={() => setLanguageModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setLanguage('id');
                  setLanguageModalOpen(false);
                }}
                className={`w-full px-4 py-3 rounded-2xl text-left text-sm font-bold flex items-center justify-between cursor-pointer ${
                  language === 'id'
                    ? 'bg-blue-50 dark:bg-blue-950/50 text-[#1673F9]'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span>Bahasa Indonesia</span>
                {language === 'id' && <span>✓</span>}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLanguage('en');
                  setLanguageModalOpen(false);
                }}
                className={`w-full px-4 py-3 rounded-2xl text-left text-sm font-bold flex items-center justify-between cursor-pointer ${
                  language === 'en'
                    ? 'bg-blue-50 dark:bg-blue-950/50 text-[#1673F9]'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span>English</span>
                {language === 'en' && <span>✓</span>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Information Modal (About / Terms / Privacy) */}
      {infoModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white dark:bg-slate-900 w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-extrabold">
                {infoModal === 'about'
                  ? t(language, 'aboutApp')
                  : infoModal === 'terms'
                    ? t(language, 'terms')
                    : t(language, 'privacy')}
              </h3>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 text-sm text-slate-600 dark:text-slate-300 space-y-3 leading-relaxed">
              {infoModal === 'about' && (
                <>
                  <p>
                    <strong>QARE</strong> adalah platform Brand Monitoring & Crisis Management
                    multi-brand untuk membantu bisnis memantau reputasi, menganalisis sentimen
                    publik, mengidentifikasi kemungkinan penyebab keluhan, serta mengelola timeline
                    penanganan krisis secara terpusat.
                  </p>
                  <p>{t(language, 'manualSourceDisclaimer')}</p>
                </>
              )}
              {infoModal === 'terms' && (
                <>
                  <p>
                    QARE disediakan sebagai aplikasi manajemen reputasi dan demonstrasi proyek
                    akademik. Pengguna bertanggung jawab atas keakuratan data laporan dan catatan
                    keluhan yang dimasukkan secara manual.
                  </p>
                  <p>
                    Persentase kemungkinan penyebab pada halaman Analisis Keluhan bersifat estimasi
                    berbasis kategori untuk membantu investigasi internal.
                  </p>
                </>
              )}
              {infoModal === 'privacy' && (
                <>
                  <p>
                    Seluruh data akun demo, daftar brand, catatan monitoring, dan riwayat keluhan
                    disimpan secara lokal di browser Anda menggunakan <code>localStorage</code>.
                  </p>
                  <p>
                    Tidak ada data yang dikirim ke server eksternal atau pihak ketiga. Anda dapat
                    menghapus seluruh data demonstrasi kapan saja melalui menu Pengaturan Umum.
                  </p>
                </>
              )}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setInfoModal(null)}
                  className="px-5 py-2 rounded-xl bg-[#1673F9] text-white text-xs font-bold cursor-pointer"
                >
                  {language === 'id' ? 'Mengerti' : 'Got it'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
