import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { strings, type Lang, type StringKey, type Tr } from './strings';

const STORAGE_KEY = 'kbm.lang';
const INDEX: Record<Lang, 0 | 1 | 2> = { kk: 0, ru: 1, en: 2 };

type LanguageValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Сөздіктен мәтін алу: t('tabHome') */
  t: (key: StringKey) => string;
  /** Деректердегі үш тілді мәнді таңдау: pick(['Қаз', 'Рус', 'Eng']) */
  pick: (value: Tr) => string;
};

const LanguageContext = createContext<LanguageValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('kk');

  // Таңдалған тілді телефонда сақтаймыз
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved === 'kk' || saved === 'ru' || saved === 'en') setLangState(saved);
      })
      .catch(() => {});
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  const value = useMemo<LanguageValue>(() => {
    const i = INDEX[lang];
    return {
      lang,
      setLang,
      t: (key) => strings[key][i],
      pick: (v) => v[i],
    };
  }, [lang, setLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
