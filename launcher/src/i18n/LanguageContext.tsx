import { createContext, useContext, useMemo, type ReactNode } from 'react';
import {
  MESSAGES,
  resolveLocale,
  type AppLocale,
  type Messages,
} from './translations';

interface LanguageContextValue {
  locale: AppLocale;
  languageName: string;
  m: Messages;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: 'ru',
  languageName: 'Русский',
  m: MESSAGES.ru,
});

export function LanguageProvider({
  language,
  children,
}: {
  language: string;
  children: ReactNode;
}) {
  const value = useMemo<LanguageContextValue>(() => {
    const locale = resolveLocale(language);
    return {
      locale,
      languageName: language,
      m: MESSAGES[locale],
    };
  }, [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n(): LanguageContextValue {
  return useContext(LanguageContext);
}
