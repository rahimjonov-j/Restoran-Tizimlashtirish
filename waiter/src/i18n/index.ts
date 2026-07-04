import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import uz from './locales/uz.json';
import ru from './locales/ru.json';

// Same pattern as admin/superadmin: locale files have a top-level "common" section
// alongside feature sections ("auth"/"tables"/...); flatten "common" into the namespace
// root so both t('save') and t('tables.title') resolve without a redundant prefix.
function flatten(locale: typeof uz) {
  const { common, ...rest } = locale;
  return { ...common, ...rest };
}

const STORAGE_KEY = 'waiter-language';
const savedLng = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;

i18n.use(initReactI18next).init({
  resources: {
    uz: { common: flatten(uz) },
    ru: { common: flatten(ru) },
  },
  lng: savedLng === 'ru' ? 'ru' : 'uz',
  fallbackLng: 'uz',
  defaultNS: 'common',
  interpolation: { escapeValue: false },
});

i18n.on('languageChanged', (lng) => {
  if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, lng);
});

export default i18n;
