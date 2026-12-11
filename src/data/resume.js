export function resumeUrl(language) {
  return resumeLanguage(language) === 'en' ? '/Gustavo Ryan Resume (English).pdf' : '/Currículo Gustavo Ryan.pdf';
}

export function resumeLanguage(language) {
  return language.startsWith('en') ? 'en' : 'pt-BR';
}
