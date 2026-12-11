import { localizedDossier, projectDossiers } from '../src/data/projectDossiers.js';

const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9+#]+/g, ' ').trim();
const indices = new WeakMap();

function indexFor(projects) {
  if (indices.has(projects)) return indices.get(projects);
  const entries = [];
  // Display names take precedence over legacy IDs and shortened titles.
  const titles = new Map(projects.flatMap(({ id, titulo }) =>
    Object.values(titulo).map(title => [normalize(title), id])));
  for (const { id, titulo, githubUrl } of projects) {
    const names = [id, githubUrl?.split('/').at(-1)];
    for (const title of Object.values(titulo)) names.push(title, title.split(' — ')[0]);
    for (const name of new Set(names.filter(Boolean).map(normalize))) {
      if (titles.has(name) && titles.get(name) !== id) continue;
      entries.push({ id, name });
    }
  }
  entries.sort((a, b) => b.name.length - a.name.length);
  indices.set(projects, entries);
  return entries;
}

function mentioned(index, question) {
  let remaining = ` ${normalize(question)} `;
  const ids = new Set();
  for (const { id, name } of index) {
    const term = ` ${name} `;
    if (!remaining.includes(term)) continue;
    ids.add(id);
    // "Terminal Portfolio" is one title, not a comparison with "Portfolio".
    remaining = remaining.replaceAll(term, ' ');
  }
  return [...ids];
}

export function projectsForQuestion(projects, question, previousUser = '') {
  const index = indexFor(projects);
  let ids = mentioned(index, question);
  const query = normalize(question);
  if (!ids.length && /\b(?:projeto|proyecto|project)\b/.test(query)) {
    const byTechnology = projects.filter(project => project.techs?.some(tech =>
      ` ${query} `.includes(` ${normalize(tech)} `)));
    if (byTechnology.length) return byTechnology.length === 1 ? byTechnology : [];
  }
  const followUp = /\b(?:arquitetura|arquitectura|architecture|contribui\w*|contribuc\w*|contribut\w*|aporte\w*|equipe|equipo|team|limit\w*|estado|status|migration|migracao|migracion|tecnologias|technologies|telas|pantallas|screens|decis\w*|funcionalidades|features|documentacao|documentacion|documentation|this project|esse projeto|nesse projeto|este proyecto|como funciona|how does it work)\b/;
  if (!ids.length && followUp.test(query)) {
    ids = mentioned(index, previousUser);
  }
  return ids.map(id => projects.find(project => project.id === id));
}

export function projectContext(projects, language) {
  if (!projects.length) return '';
  if (projects.length > 3) return '\nAsk which of the named projects to examine first for dossier-level details.';
  const facts = projects.map(({ id, githubUrl, demoUrl }) => ({
    id, ...localizedDossier(id, language), githubUrl, demoUrl, contributionSource: projectDossiers[id]?.contributionSource,
  }));
  return `\nDossiês editoriais selecionados (dados do catálogo, idioma do turno): ${JSON.stringify(facts)}`;
}

// Only the recovery path uses an excerpt. Tool requests and comparison questions
// retain their normal failure handling and never claim an action was performed.
export function dossierExcerpt(project, lang, labels) {
  const facts = localizedDossier(project.id, lang);
  const byGustavo = { en: 'Gustavo’s documented contribution', pt: 'Contribuição documentada de Gustavo', es: 'Contribución documentada de Gustavo' }[lang];
  const lines = [project.titulo[lang], project.descricao[lang]];
  for (const [field, value] of Object.entries(facts)) {
    lines.push(field === 'contribution' ? `${byGustavo} — “${value}”` : `${labels[field]} — ${value}`);
  }
  if (projectDossiers[project.id].contributionSource) lines.push(projectDossiers[project.id].contributionSource);
  if (project.githubUrl) lines.push(`GitHub — ${project.githubUrl}`);
  if (project.demoUrl) lines.push(`${{ en: 'Published app', pt: 'Aplicação publicada', es: 'Aplicación publicada' }[lang]} — ${project.demoUrl}`);
  return lines.join('\n\n');
}
