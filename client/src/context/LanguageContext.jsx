import { createContext, useContext, useEffect, useState } from 'react';
import { translations } from '../i18n/translations.js';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('gg_lang') || 'en');

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang);
    localStorage.setItem('gg_lang', lang);
  }, [lang]);

  const t = (key, params) => {
    let str = translations[lang]?.[key] ?? translations.en[key] ?? key;
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        str = str.replaceAll(`{${k}}`, String(v));
      }
    }
    return str;
  };

  const toggleLang = () => setLang((l) => (l === 'en' ? 'bm' : 'en'));

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
