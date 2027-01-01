'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';

const ALL_LANGUAGES = [
  { code: 'ar', native: 'العربية',    dir: 'rtl' },
  { code: 'en', native: 'English',    dir: 'ltr' },
  { code: 'fr', native: 'Français',   dir: 'ltr' },
  { code: 'de', native: 'Deutsch',    dir: 'ltr' },
  { code: 'nl', native: 'Nederlands', dir: 'ltr' },
  { code: 'tr', native: 'Türkçe',     dir: 'ltr' },
  { code: 'es', native: 'Español',    dir: 'ltr' },
  { code: 'it', native: 'Italiano',   dir: 'ltr' },
  { code: 'fa', native: 'فارسی',      dir: 'rtl' },
  { code: 'ku', native: 'کوردی',      dir: 'rtl' },
  { code: 'ru', native: 'Русский',    dir: 'ltr' },
  { code: 'zh', native: '中文',        dir: 'ltr' },
  { code: 'ja', native: '日本語',      dir: 'ltr' },
  { code: 'ko', native: '한국어',      dir: 'ltr' },
  { code: 'ur', native: 'Urdu',       dir: 'ltr' },
];

interface LanguageSelectorProps {
  plan: 'bronze' | 'silver';
  value: string[];
  onChange: (langs: string[]) => void;
}

export default function LanguageSelector({ plan, value, onChange }: LanguageSelectorProps) {
  const { language, dir } = useLanguage();
  const tx = (ar: string, en: string, ur: string) => (language === 'ur' ? ur : dir === 'rtl' ? ar : en);
  const isBronze = plan === 'bronze';
  const maxLangs = isBronze ? 2 : ALL_LANGUAGES.length;
  const [trimWarning, setTrimWarning] = useState(false);

  useEffect(() => {
    if (isBronze && value.length > 2) {
      const others = value.filter(l => l !== 'ar');
      const trimmed = others.length > 0 ? ['ar', others[0]] : ['ar'];
      onChange(trimmed);
      setTrimWarning(true);
      const t = setTimeout(() => setTrimWarning(false), 4000);
      return () => clearTimeout(t);
    }
  }, [plan]);

  const toggle = (code: string) => {
    if (code === 'ar') return;
    if (value.includes(code)) {
      onChange(value.filter(l => l !== code));
    } else {
      if (isBronze && value.length >= maxLangs) return;
      onChange([...value, code]);
    }
  };

  return (
    <div className="space-y-3">

      <div className="flex items-center gap-2 text-sm">
        {isBronze ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-medium text-xs">
            {tx('🥉 برونزي: لغتان كحد أقصى', '🥉 Bronze: up to 2 languages', '🥉 Bronze: zyada se zyada 2 zabanein')}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium text-xs">
            {tx(`🥈 فضي: حتى ${ALL_LANGUAGES.length} لغة`, `🥈 Silver: up to ${ALL_LANGUAGES.length} languages`, `🥈 Silver: ${ALL_LANGUAGES.length} zabanon tak`)}
          </span>
        )}
        <span className="text-gray-400 text-xs">
          {value.length}/{maxLangs} {tx('مختار', 'selected', 'muntakhib')}
        </span>
      </div>

      {trimWarning && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold animate-in fade-in duration-300">
          {tx('⚠️ تم تقليل اللغات إلى لغتين بسبب تغيير الباقة', '⚠️ Languages were reduced to two because the plan changed', '⚠️ Plan tabdeel hone ki wajah se zabanein do kar di gayin')}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {ALL_LANGUAGES.map((lang) => {
          const isArabic = lang.code === 'ar';
          const isSelected = value.includes(lang.code);
          const isDisabled = isArabic || (!isSelected && isBronze && value.length >= maxLangs);

          return (
            <button
              key={lang.code}
              type="button"
              disabled={isDisabled}
              onClick={() => toggle(lang.code)}
              className={[
                'relative flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-all duration-150 select-none text-right',
                isSelected
                  ? 'bg-[#2d5016] border-[#2d5016] text-white shadow-sm'
                  : 'bg-white border-gray-200 text-gray-700 hover:border-gray-400',
                isDisabled && !isSelected
                  ? 'opacity-40 cursor-not-allowed hover:border-gray-200'
                  : 'cursor-pointer',
                isArabic ? 'ring-1 ring-[#2d5016] ring-offset-1' : '',
              ].join(' ')}
            >

              <span
                className={[
                  'w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 text-[10px]',
                  isSelected ? 'bg-white border-white text-[#2d5016]' : 'border-gray-300',
                ].join(' ')}
              >
                {isSelected && '✓'}
              </span>

              <span className="font-medium leading-none" dir={lang.dir}>
                {lang.native}
              </span>

              {isArabic && (
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] opacity-50">
                  🔒
                </span>
              )}
            </button>
          );
        })}
      </div>

      {isBronze && value.length >= 2 && (
        <p className="text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded-lg border border-amber-100">
          {tx('⚠️ وصلت للحد الأقصى للباقة البرونزية. للمزيد من اللغات، قم بالترقية إلى الباقة الفضية.', '⚠️ You have reached the Bronze plan limit. Upgrade to Silver for more languages.', '⚠️ Aap Bronze plan ki had tak pohnch gaye hain. Mazeed zabanon ke liye Silver plan par upgrade karein.')}
        </p>
      )}
    </div>
  );
}
