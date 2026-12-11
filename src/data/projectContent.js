import { supportedLanguage } from '../i18n/languages.js';

export function projectContent(project, field, language, translate) {
  const lang = supportedLanguage(language) ?? 'pt';
  const value = project[field];
  if (typeof value === 'string') return value;
  if (value?.[lang]) return value[lang];
  const key = project.chavesI18n?.[field];
  return key ? translate(key) : field === 'titulo' ? project.id : '';
}
