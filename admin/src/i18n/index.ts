import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import uz from './locales/uz.json';
import ru from './locales/ru.json';

// Locale JSON files have a top-level "common" section (save/cancel/search/...) alongside
// "nav"/"auth"/etc. Flatten "common" into the namespace root so both t('save') (a common-section
// key) and t('nav.dashboard') (a sectioned key) resolve without a redundant "common.save" prefix.
function flatten(locale: typeof uz) {
  const { common, ...rest } = locale;
  return { ...common, ...rest };
}

i18n.use(initReactI18next).init({
  resources: {
    uz: { common: flatten(uz) },
    ru: { common: flatten(ru) },
  },
  lng: 'uz',
  fallbackLng: 'uz',
  defaultNS: 'common',
  interpolation: { escapeValue: false },
});

export default i18n;
