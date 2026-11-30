import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, User, Sparkles } from 'lucide-react';
import { useQare } from '../context/QareContext';
import { t } from '../utils/i18n';
import { LoginHeroIllustration, QareLogoMark } from './Illustrations';

export const AuthPage: React.FC = () => {
  const { login, loginDemo, register, rememberMe, rememberedUsername, language, setLanguage } =
    useQare();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [username, setUsername] = useState(rememberMe ? rememberedUsername : '');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(rememberMe);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const res = await login(username, password, remember);
        if (!res.ok) {
          setError(res.error || 'Login failed');
        }
      } else {
        if (password !== confirmPassword) {
          setError(
            language === 'id'
              ? 'Konfirmasi password tidak cocok.'
              : 'Password confirmation does not match.'
          );
          setSubmitting(false);
          return;
        }
        const res = await register({ username, fullName, email, password });
        if (!res.ok) {
          setError(res.error || 'Registration failed');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoFill = async () => {
    setError(null);
    setSubmitting(true);
    await loginDemo();
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-[#1673F9] flex flex-col lg:flex-row lg:items-stretch">
      {/* Top / Left Blue Hero Section matching PDF Page 1 */}
      <div className="relative flex-1 flex flex-col items-center justify-center px-6 pt-8 pb-6 lg:px-14 lg:py-12 text-white">
        {/* Language quick switch */}
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6 flex items-center gap-1 bg-white/15 backdrop-blur-sm rounded-lg p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setLanguage('id')}
            className={`px-2.5 py-1 rounded-md transition-colors ${
              language === 'id' ? 'bg-[#FFD900] text-slate-900' : 'text-white hover:bg-white/10'
            }`}
          >
            ID
          </button>
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`px-2.5 py-1 rounded-md transition-colors ${
              language === 'en' ? 'bg-[#FFD900] text-slate-900' : 'text-white hover:bg-white/10'
            }`}
          >
            EN
          </button>
        </div>

        {/* QARE Logo */}
        <div className="flex items-center gap-2.5 mb-3">
          <QareLogoMark className="w-9 h-9" variant="yellow" />
          <span className="text-2xl font-extrabold tracking-tight text-white">QARE</span>
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-center leading-tight max-w-md text-balance">
          {t(language, 'appTagline')}
        </h1>
        <p className="mt-2 text-sm text-blue-100 text-center max-w-sm">
          {mode === 'login'
            ? t(language, 'loginSubtitle')
            : language === 'id'
              ? 'Buat akun demonstrasi untuk mulai memantau brand Anda'
              : 'Create a demonstration account to start monitoring your brands'}
        </p>

        {/* Brand monitoring illustration */}
        <div className="mt-5 w-full max-w-[290px] sm:max-w-[330px] lg:max-w-[380px]">
          <LoginHeroIllustration className="w-full h-auto drop-shadow-md" />
        </div>

        <p className="hidden lg:block mt-6 text-xs text-blue-100/90 max-w-md text-center">
          {t(language, 'demoAuthNote')}
        </p>
      </div>

      {/* Bottom / Right White Auth Sheet matching PDF Page 1 */}
      <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-t-[36px] lg:rounded-t-none lg:rounded-l-[40px] px-6 pt-5 pb-10 sm:px-10 lg:w-[500px] xl:w-[540px] flex flex-col justify-center shadow-2xl">
        {/* Top blue grab handle matching PDF Page 1 */}
        <div className="w-24 h-1.5 bg-[#1673F9] rounded-full mx-auto mb-6 lg:hidden" />

        <div className="w-full max-w-md mx-auto">
          <div className="mb-5 hidden lg:block">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {mode === 'login' ? t(language, 'login') : t(language, 'signup')}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {mode === 'login'
                ? t(language, 'loginSubtitle')
                : language === 'id'
                  ? 'Daftar akun demo lokal'
                  : 'Register a local demo account'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 px-4 py-3 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm font-medium"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div className="relative flex items-center bg-[#1673F9] rounded-full p-1.5 shadow-sm">
                  <div className="w-10 h-10 rounded-full bg-white text-slate-800 flex items-center justify-center shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t(language, 'fullName')}
                    required
                    className="w-full bg-transparent px-3.5 py-2 text-sm text-white placeholder-white/80 focus:outline-none font-medium"
                  />
                </div>

                <div className="relative flex items-center bg-[#1673F9] rounded-full p-1.5 shadow-sm">
                  <div className="w-10 h-10 rounded-full bg-white text-slate-800 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t(language, 'email')}
                    required
                    className="w-full bg-transparent px-3.5 py-2 text-sm text-white placeholder-white/80 focus:outline-none font-medium"
                  />
                </div>
              </>
            )}

            {/* Username Pill Input matching PDF Page 1 */}
            <div className="relative flex items-center bg-[#1673F9] rounded-full p-1.5 shadow-sm">
              <div className="w-10 h-10 rounded-full bg-white text-slate-800 flex items-center justify-center shrink-0">
                <User className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t(language, 'username')}
                required
                autoComplete="username"
                className="w-full bg-transparent px-3.5 py-2 text-sm text-white placeholder-white/80 focus:outline-none font-medium"
              />
            </div>

            {/* Password Pill Input matching PDF Page 1 */}
            <div className="relative flex items-center bg-[#1673F9] rounded-full p-1.5 shadow-sm">
              <div className="w-10 h-10 rounded-full bg-white text-slate-800 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t(language, 'password')}
                required
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                className="w-full bg-transparent px-3.5 py-2 text-sm text-white placeholder-white/80 focus:outline-none font-medium"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="w-10 h-10 rounded-full text-white/90 hover:text-white flex items-center justify-center shrink-0 transition-colors"
              >
                {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
              </button>
            </div>

            {mode === 'signup' && (
              <div className="relative flex items-center bg-[#1673F9] rounded-full p-1.5 shadow-sm">
                <div className="w-10 h-10 rounded-full bg-white text-slate-800 flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t(language, 'confirmPassword')}
                  required
                  className="w-full bg-transparent px-3.5 py-2 text-sm text-white placeholder-white/80 focus:outline-none font-medium"
                />
              </div>
            )}

            {/* Remember me toggle matching PDF Page 1 */}
            {mode === 'login' && (
              <div className="flex items-center justify-between px-1 pt-1">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t(language, 'rememberMe')}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={remember}
                  onClick={() => setRemember((prev) => !prev)}
                  className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center ${
                    remember ? 'bg-[#1673F9] justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
                </button>
              </div>
            )}

            {/* Primary Yellow Login Button matching PDF Page 1 */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-full bg-[#FFD900] hover:bg-[#F2CC00] active:scale-[0.99] text-[#1673F9] font-extrabold text-base shadow-md transition-all disabled:opacity-60 cursor-pointer"
            >
              {mode === 'login' ? t(language, 'login') : t(language, 'signup')}
            </button>
          </form>

          {/* Instant Demo Access */}
          <div className="mt-4">
            <button
              type="button"
              onClick={handleDemoFill}
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-full border border-blue-200 dark:border-slate-700 bg-blue-50/70 dark:bg-slate-800 hover:bg-blue-100/80 dark:hover:bg-slate-700 text-[#1673F9] dark:text-blue-400 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t(language, 'demoLoginBtn')} (yasmine / demo1234)</span>
            </button>
          </div>

          <div className="mt-5 text-center text-sm text-slate-600 dark:text-slate-400">
            {mode === 'login' ? t(language, 'noAccount') : t(language, 'hasAccount')}{' '}
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'signup' : 'login');
                setError(null);
              }}
              className="font-bold text-slate-900 dark:text-white hover:text-[#1673F9] underline-offset-2 hover:underline cursor-pointer"
            >
              {mode === 'login' ? t(language, 'signup') : t(language, 'login')}
            </button>
          </div>

          <p className="mt-4 text-[11px] text-center text-slate-400 dark:text-slate-500">
            {t(language, 'demoAuthNote')}
          </p>
        </div>
      </div>
    </div>
  );
};
