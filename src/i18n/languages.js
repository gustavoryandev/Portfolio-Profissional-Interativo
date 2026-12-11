export const languages = {
  pt: { name: 'Português', tag: 'pt-BR', prompt: 'Brazilian Portuguese' },
  en: { name: 'English', tag: 'en', prompt: 'English' },
  es: { name: 'Español', tag: 'es-419', prompt: 'neutral Latin American Spanish' },
};

export const languageIds = Object.keys(languages);
export const languageStorageKey = 'i18nextLng';

export function supportedLanguage(value) {
  const id = typeof value === 'string' && value.trim().toLowerCase().split(/[-_]/)[0];
  return Object.hasOwn(languages, id) ? id : undefined;
}

export function languageIndex(language) {
  return languageIds.indexOf(supportedLanguage(language) ?? 'pt');
}

export function preferredLanguage(saved, browserLanguages = []) {
  return supportedLanguage(saved) ?? browserLanguages.map(supportedLanguage).find(Boolean) ?? 'pt';
}

export function localeFor(language) {
  const id = supportedLanguage(language) ?? 'pt';
  return id === 'en' ? 'en-US' : languages[id].tag;
}

const languageCommand = String.raw`(?:please\s+|por favor,?\s+)?(?:responde|resp[oó]ndeme|responda|responda-me|responder|contesta|answer|reply|respond)\s+(?:en|em|in)\s+(espa[ñn]ol|spanish|espanhol|english|ingl[eéê]s|portugu[eéê]s|portuguese)(?:\s+(?:por favor|please))?`;
const trailingLanguage = new RegExp(String.raw`(?:^|[.!?¡¿,;]\s*|\s+)${languageCommand}[.!?,\s]*$`, 'iu');
const leadingLanguage = new RegExp(String.raw`^${languageCommand}\s*[:,;.!]\s*`, 'iu');

export function replyLanguageFor(text, fallback) {
  const language = (text.match(trailingLanguage) ?? text.match(leadingLanguage))?.[1]?.toLowerCase();
  if (!language) return supportedLanguage(fallback) ?? 'pt';
  if (/^(?:eng|ing)/.test(language)) return 'en';
  return language.startsWith('port') ? 'pt' : 'es';
}

export function questionWithoutLanguageRequest(text) {
  return text.replace(trailingLanguage, '').replace(leadingLanguage, '').trim() || text;
}
