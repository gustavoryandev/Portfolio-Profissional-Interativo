import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import pt from "./pt.json";
import en from "./en.json";
import es from "./es.json";
import { languageIds, languages, languageStorageKey, preferredLanguage, supportedLanguage } from './languages.js';

const resources = {
  pt: { translation: pt },
  en: { translation: en },
  es: { translation: es },
};

let saved;
try { saved = globalThis.localStorage?.getItem(languageStorageKey); } catch { /* Storage may be unavailable. */ }
const browser = globalThis.navigator;

i18n.use(initReactI18next).init({
  resources,
  lng: preferredLanguage(saved, browser?.languages?.length ? browser.languages : [browser?.language]),
  supportedLngs: languageIds,
  load: 'languageOnly',
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

function updateDocument(language) {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = languages[language].tag;
  const page = document.documentElement.dataset.i18nPage === 'portal' ? 'portal.metadata' : 'metadata';
  document.title = i18n.t(`${page}.title`);
  document.querySelector('meta[name="description"]')?.setAttribute('content', i18n.t(`${page}.description`));
}

updateDocument(i18n.resolvedLanguage);
i18n.on('languageChanged', value => {
  const language = supportedLanguage(value);
  if (!language) return;
  updateDocument(language);
  try { globalThis.localStorage?.setItem(languageStorageKey, language); } catch { /* Keep the current UI language. */ }
});

export default i18n;
