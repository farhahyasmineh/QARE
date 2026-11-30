import React from 'react';
import { PlatformSource } from '../types';

export const QareLogoMark: React.FC<{ className?: string; variant?: 'yellow' | 'blue' }> = ({
  className = 'w-8 h-8',
  variant = 'yellow',
}) => {
  const strokeColor = variant === 'yellow' ? '#FFD900' : '#1673F9';
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="11" stroke={strokeColor} strokeWidth="5" />
      <path
        d="M26 26L34 34"
        stroke={strokeColor}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="18" cy="18" r="3.5" fill="#FFFFFF" />
    </svg>
  );
};

/**
 * Custom brand monitoring hero illustration matching Page 1 of the QARE PDF prototype:
 * Stylized dashboard building grid, laptop with location pin, yellow folder with eye magnifier,
 * and orange/yellow profile checklist card.
 */
export const LoginHeroIllustration: React.FC<{ className?: string }> = ({
  className = 'w-full max-w-[300px] h-auto',
}) => (
  <svg viewBox="0 0 340 210" fill="none" className={className} aria-hidden="true">
    {/* Back dashboard wireframe building */}
    <rect
      x="56"
      y="20"
      width="172"
      height="148"
      rx="10"
      fill="#1673F9"
      stroke="#FFD900"
      strokeWidth="1.6"
      strokeOpacity="0.85"
    />
    {/* Grid user squares */}
    <rect x="74" y="42" width="38" height="38" rx="6" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="1.5" />
    <circle cx="93" cy="57" r="6" stroke="#FFD900" strokeWidth="1.5" />
    <path d="M83 74C83 68.5 87.5 65 93 65C98.5 65 103 68.5 103 74" stroke="#FFD900" strokeWidth="1.5" strokeLinecap="round" />

    <rect x="124" y="42" width="38" height="38" rx="6" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="1.5" />
    <rect x="174" y="42" width="38" height="38" rx="6" fill="#F97316" stroke="#FFD900" strokeWidth="1.5" />
    <circle cx="193" cy="57" r="6" stroke="#FFFFFF" strokeWidth="1.5" />
    <path d="M183 74C183 68.5 187.5 65 193 65C198.5 65 203 68.5 203 74" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />

    <rect x="74" y="92" width="38" height="38" rx="6" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.5" />
    <rect x="124" y="92" width="38" height="38" rx="6" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.5" />

    {/* Center White Laptop Screen */}
    <path d="M112 106L216 106L228 164L100 164L112 106Z" fill="#FFFFFF" />
    <rect x="92" y="164" width="144" height="8" rx="4" fill="#E2E8F0" />
    {/* Location pin inside laptop */}
    <path
      d="M164 116C155.7 116 149 122.7 149 131C149 141.5 164 155 164 155C164 155 179 141.5 179 131C179 122.7 172.3 116 164 116Z"
      stroke="#FFD900"
      strokeWidth="2.4"
      fill="#FFFBEB"
    />
    <circle cx="164" cy="131" r="5" stroke="#FFD900" strokeWidth="2.2" />

    {/* Left Yellow Folder / Reports with Eye Magnifier */}
    <g transform="rotate(-7 54 148)">
      <rect x="26" y="110" width="66" height="82" rx="7" fill="#FFD900" />
      <rect x="33" y="104" width="66" height="82" rx="7" fill="#FFE44D" stroke="#F59E0B" strokeWidth="1" />
      <circle cx="48" cy="121" r="7" fill="#F97316" />
      <circle cx="48" cy="119" r="2.5" fill="#FFF" />
      <rect x="60" y="117" width="28" height="3" rx="1.5" fill="#B45309" fillOpacity="0.45" />
      <rect x="60" y="123" width="20" height="3" rx="1.5" fill="#B45309" fillOpacity="0.35" />
      <rect x="39" y="138" width="50" height="3" rx="1.5" fill="#B45309" fillOpacity="0.35" />
      <rect x="39" y="146" width="44" height="3" rx="1.5" fill="#B45309" fillOpacity="0.35" />
      <rect x="39" y="154" width="38" height="3" rx="1.5" fill="#B45309" fillOpacity="0.35" />
    </g>
    {/* Magnifier over folder */}
    <circle cx="82" cy="162" r="15" fill="#FFFBEB" stroke="#0D47A1" strokeWidth="3.5" />
    <ellipse cx="82" cy="162" rx="8" ry="5" stroke="#0D47A1" strokeWidth="2" />
    <circle cx="82" cy="162" r="2.5" fill="#0D47A1" />
    <path d="M93 173L106 186" stroke="#0D47A1" strokeWidth="4" strokeLinecap="round" />

    {/* Right Floating Analytics Cards */}
    <rect x="206" y="72" width="76" height="72" rx="8" fill="#FFD900" />
    <rect x="214" y="82" width="28" height="44" rx="4" fill="#FDE047" stroke="#EAB308" strokeWidth="1.2" />
    <rect x="248" y="86" width="24" height="4" rx="2" fill="#CA8A04" />
    <rect x="248" y="95" width="20" height="4" rx="2" fill="#CA8A04" />
    <rect x="248" y="106" width="24" height="12" rx="4" fill="#FEF08A" />

    {/* Top Right Profile Checklist Card */}
    <rect x="244" y="34" width="66" height="62" rx="8" fill="#F97316" />
    <circle cx="277" cy="40" r="17" fill="#FDBA74" stroke="#F97316" strokeWidth="2.5" />
    <circle cx="277" cy="36" r="5.5" fill="#1E293B" />
    <path d="M266 51C266 45 271 42 277 42C283 42 288 45 288 51" fill="#1D4ED8" />
    {/* Magnifying glass ring around avatar */}
    <circle cx="277" cy="40" r="19" stroke="#FFD900" strokeWidth="3.2" />
    <path d="M291 53L304 66" stroke="#FFD900" strokeWidth="4" strokeLinecap="round" />
    <rect x="252" y="65" width="10" height="8" rx="2" fill="#1D4ED8" />
    <rect x="266" y="67" width="32" height="3.5" rx="1.75" fill="#FED7AA" />
    <rect x="252" y="78" width="10" height="8" rx="2" fill="#1D4ED8" />
    <rect x="266" y="80" width="26" height="3.5" rx="1.75" fill="#FED7AA" />
  </svg>
);

export const CategoryMonitorIcon: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="5" y="10" width="30" height="22" rx="3" stroke="#1673F9" strokeWidth="2.4" />
    <path d="M10 21H15L18 15L22 26L25 21H30" stroke="#1673F9" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M16 32V38M24 32V38M12 38H28" stroke="#1673F9" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="34" cy="14" r="7" fill="#EFF6FF" stroke="#1673F9" strokeWidth="2.4" />
    <path d="M39 19L44 24" stroke="#1673F9" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

export const CategoryComplaintIcon: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <path
      d="M24 8C14.6 8 7 14.5 7 22.5C7 26.8 9.2 30.7 12.8 33.4L10 40L18.4 36.4C20.2 36.8 22.1 37 24 37C33.4 37 41 30.5 41 22.5C41 14.5 33.4 8 24 8Z"
      stroke="#1673F9"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path d="M24 15V24" stroke="#1673F9" strokeWidth="3" strokeLinecap="round" />
    <circle cx="24" cy="29.5" r="1.8" fill="#1673F9" />
  </svg>
);

export const CategoryAnalysisIcon: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <circle cx="24" cy="24" r="16" stroke="#1673F9" strokeWidth="3.5" />
    <path d="M24 8A16 16 0 0 1 40 24H24V8Z" fill="#1673F9" fillOpacity="0.18" />
    <rect x="16" y="24" width="3.5" height="8" rx="1" fill="#1673F9" />
    <rect x="22" y="20" width="3.5" height="12" rx="1" fill="#1673F9" />
    <rect x="28" y="16" width="3.5" height="16" rx="1" fill="#1673F9" />
  </svg>
);

export const CategoryOverviewIcon: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="8" y="30" width="6" height="10" rx="1.5" stroke="#1673F9" strokeWidth="2.2" />
    <rect x="17" y="25" width="6" height="15" rx="1.5" stroke="#1673F9" strokeWidth="2.2" />
    <rect x="26" y="20" width="6" height="20" rx="1.5" stroke="#1673F9" strokeWidth="2.2" />
    <rect x="35" y="15" width="6" height="25" rx="1.5" stroke="#1673F9" strokeWidth="2.2" />
    <path d="M9 22L21 15L39 9" stroke="#1673F9" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M33 8L39.5 8.8L37.5 15" stroke="#1673F9" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const PlatformBadgeIcon: React.FC<{ source: PlatformSource; className?: string }> = ({
  source,
  className = 'w-12 h-12',
}) => {
  switch (source) {
    case 'Instagram':
      return (
        <div
          className={`${className} rounded-2xl flex items-center justify-center text-white shadow-sm shrink-0`}
          style={{
            background: 'linear-gradient(135deg, #F58529 0%, #DD2A7B 50%, #515BD4 100%)',
          }}
        >
          <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
          </svg>
        </div>
      );
    case 'TikTok':
      return (
        <div className={`${className} rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-sm shrink-0`}>
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
          </svg>
        </div>
      );
    case 'X (Twitter)':
      return (
        <div className={`${className} rounded-2xl bg-slate-800 text-white flex items-center justify-center shadow-sm shrink-0`}>
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </div>
      );
    case 'Facebook':
      return (
        <div className={`${className} rounded-2xl bg-[#1877F2] text-white flex items-center justify-center shadow-sm shrink-0 font-extrabold text-xl`}>
          f
        </div>
      );
    case 'Website':
      return (
        <div className={`${className} rounded-2xl bg-sky-600 text-white flex items-center justify-center shadow-sm shrink-0`}>
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
          </svg>
        </div>
      );
    case 'Customer Service':
      return (
        <div className={`${className} rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shrink-0`}>
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
            <rect x="2" y="13" width="4" height="6" rx="1.5" />
            <rect x="18" y="13" width="4" height="6" rx="1.5" />
            <path d="M18 19a3 3 0 0 1-3 3h-3" />
          </svg>
        </div>
      );
    default:
      return (
        <div className={`${className} rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0`}>
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
        </div>
      );
  }
};

export const AVATAR_PRESETS: { id: string; label: string; bg: string; initialsBg: string; accent: string }[] = [
  { id: 'avatar-1', label: 'Azure Classic', bg: 'from-sky-400 to-blue-600', initialsBg: '#1673F9', accent: '#FFD900' },
  { id: 'avatar-2', label: 'Sunny Gold', bg: 'from-amber-400 to-orange-500', initialsBg: '#D97706', accent: '#FFFFFF' },
  { id: 'avatar-3', label: 'Emerald Mint', bg: 'from-emerald-400 to-teal-600', initialsBg: '#059669', accent: '#FFFFFF' },
  { id: 'avatar-4', label: 'Indigo Slate', bg: 'from-indigo-500 to-blue-700', initialsBg: '#4338CA', accent: '#FFD900' },
];

export const UserAvatar: React.FC<{
  name: string;
  avatarId?: string;
  sizeClass?: string;
}> = ({ name, avatarId = 'avatar-1', sizeClass = 'w-12 h-12 text-base' }) => {
  const preset = AVATAR_PRESETS.find((a) => a.id === avatarId) || AVATAR_PRESETS[0];
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <div
      className={`${sizeClass} rounded-full bg-gradient-to-br ${preset.bg} text-white font-bold flex items-center justify-center ring-2 ring-white/80 dark:ring-slate-700 shadow-sm select-none shrink-0`}
      aria-label={name}
    >
      {initials || 'Q'}
    </div>
  );
};
