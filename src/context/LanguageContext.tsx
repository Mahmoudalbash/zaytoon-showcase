"use client";

import React, { createContext, useContext, useEffect, useSyncExternalStore, ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { translations, Language } from '@/lib/translations';
import { localeFromPath } from '@/lib/locales';

// Urdu is written in Latin letters (Roman Urdu) across the app, so it is LTR.
const RTL_LANGS = ['ar', 'fa', 'ku'];

interface LanguageContextType {
    language: Language;
    displayLang: string;
    setLanguage: (lang: string) => void;
    t: typeof translations['en'];
    dir: 'ltr' | 'rtl';
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

function resolveTranslationLang(code: string): Language {
    if (code === 'nl') return 'nl';
    if (code === 'ur') return 'ur';
    return RTL_LANGS.includes(code) ? 'ar' : 'en';
}

const STORAGE_KEY = 'zaytoon-lang';
const DEFAULT_LANG = 'ar';

// The chosen language lives in localStorage. If storage is blocked (private
// window), it is kept in memory for this visit.
let memoryLang: string | null = null;
const listeners = new Set<() => void>();

function readLang(): string {
    try {
        return localStorage.getItem(STORAGE_KEY) ?? memoryLang ?? DEFAULT_LANG;
    } catch {
        return memoryLang ?? DEFAULT_LANG;
    }
}

function saveLang(lang: string) {
    memoryLang = lang;
    try {
        localStorage.setItem(STORAGE_KEY, lang);
    } catch {}
    listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
    listeners.add(notify);
    return () => {
        listeners.delete(notify);
    };
}

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
    // The language in the address (/nl/...) wins, also on the server: the page
    // arrives in the right language instead of switching after it loads.
    const pathLocale = localeFromPath(usePathname());
    const chosenLang = useSyncExternalStore(subscribe, readLang, () => DEFAULT_LANG);
    const displayLang = pathLocale ?? chosenLang;

    useEffect(() => {
        if (pathLocale) saveLang(pathLocale);
    }, [pathLocale]);

    const dir: 'ltr' | 'rtl' = RTL_LANGS.includes(displayLang) ? 'rtl' : 'ltr';

    useEffect(() => {
        document.documentElement.dir = dir;
        document.documentElement.lang = displayLang;
    }, [dir, displayLang]);

    const language = resolveTranslationLang(displayLang);
    const t = translations[language] as typeof translations['en'];

    const value = {
        language,
        displayLang,
        setLanguage: saveLang,
        t,
        dir,
    };

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};
