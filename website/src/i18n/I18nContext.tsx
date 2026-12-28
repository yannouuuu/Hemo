import { createContext, useContext, createSignal, onMount, type ParentComponent, type Accessor } from 'solid-js';
import { translations, type Locale } from './translations';

interface I18nContextValue {
  locale: Accessor<Locale>;
  setLocale: (locale: Locale) => void;
  t: () => typeof translations.en;
}

const I18nContext = createContext<I18nContextValue>();

export const I18nProvider: ParentComponent = (props) => {
  const [locale, setLocaleSignal] = createSignal<Locale>('en');

  onMount(() => {
    const stored = localStorage.getItem('hemo-lang');
    if (stored === 'fr' || stored === 'en') {
      setLocaleSignal(stored);
    } else {
      // Detect browser language
      const browserLang = navigator.language.split('-')[0];
      if (browserLang === 'fr') setLocaleSignal('fr');
    }
  });

  const setLocale = (newLocale: Locale) => {
    setLocaleSignal(newLocale);
    localStorage.setItem('hemo-lang', newLocale);
    document.documentElement.lang = newLocale;
  };

  const t = () => translations[locale()];

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {props.children}
    </I18nContext.Provider>
  );
};

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
