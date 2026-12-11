import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createInstance } from 'i18next';
import { languageIds, preferredLanguage, replyLanguageFor } from '../src/i18n/languages.js';
import { dossierFields, localizedDossier, projectDossiers } from '../src/data/projectDossiers.js';
import { ACTION_TARGETS, LAB_MODES } from '../src/services/portfolioActions.js';
import { difficultyName, games } from '../src/arcade/catalog.js';
import { createLaboratory } from '../src/services/laboratory.js';
import { isBeyondHintQuestion } from '../src/data/rickDimensions.js';
import { themes } from '../src/data/themes.js';

function entries(value, prefix = '') {
  if (value && typeof value === 'object') return Object.entries(value)
    .flatMap(([key, child]) => entries(child, prefix ? `${prefix}.${key}` : key));
  return [[prefix, value]];
}

test('all three languages have complete nonempty keys, matching variables and plurals without fallback', async () => {
  const resources = Object.fromEntries(await Promise.all(languageIds.map(async lang => [lang, { translation:
    JSON.parse(await readFile(new URL(`../src/i18n/${lang}.json`, import.meta.url), 'utf8')),
  }])));
  const pt = new Map(entries(resources.pt.translation));
  const tokens = text => [...text.matchAll(/{{(.*?)}}|\$t\(([^)]+)\)|\[[A-Z_]+(?::[A-Z0-9]+)?\]/g)].map(match => match[0]).sort();
  for (const lang of languageIds) {
    const translated = new Map(entries(resources[lang].translation));
    assert.deepEqual([...pt.keys()].sort(), [...translated.keys()].sort(), lang);
    for (const { id } of themes) assert.ok(translated.get(`navbar.appearance.${id}`), `${lang}:${id}`);
    for (const [key, text] of pt) {
      assert.equal(typeof translated.get(key), 'string', `${lang}:${key}`);
      assert.ok(translated.get(key).trim(), `${lang}:${key}`);
      assert.deepEqual(tokens(translated.get(key)), tokens(text), `${lang}:${key}`);
    }
    const i18n = await createInstance().init({ lng: lang, resources, fallbackLng: false });
    for (const key of pt.keys()) if (key.endsWith('_one')) {
      const stem = key.replace(/_one$/, '');
      for (const count of [0, 1, 2, 1_000_000]) assert.notEqual(i18n(stem, { count }), stem, `${lang}:${stem}:${count}`);
    }
  }
  const hint = resources.es.translation.rick.beyond.clues;
  assert.ok(isBeyondHintQuestion(hint.prompt));
  assert.equal(hint.record.text.match(/[A-Z_]{3,} [A-Z_]{3,} [A-Z_]{3,}-[A-Z_]{3,}/)?.[0],
    resources.en.translation.rick.beyond.clues.record.text.match(/[A-Z_]{3,} [A-Z_]{3,} [A-Z_]{3,}-[A-Z_]{3,}/)?.[0]);
});

test('Spanish variants and explicit request languages use the supported catalog', () => {
  for (const locale of ['es', 'es-ES', 'es-MX', 'es-AR', 'es-CO', 'es-419']) {
    assert.equal(preferredLanguage(null, [locale]), 'es');
    assert.equal(preferredLanguage('pt-BR', [locale]), 'pt');
  }
  assert.equal(preferredLanguage('en', ['es-MX']), 'en');
  assert.equal(preferredLanguage('invalid', ['fr-FR', 'es-CO']), 'es');
  assert.equal(preferredLanguage(null, ['fr-FR']), 'pt');
  assert.equal(replyLanguageFor('¿Quién es Gustavo? Responde en inglés.', 'es-MX'), 'en');
  assert.equal(replyLanguageFor('Please answer in Spanish', 'en'), 'es');
  assert.equal(replyLanguageFor('Responde en inglés: ¿Quién es Gustavo?', 'es'), 'en');
  assert.equal(replyLanguageFor('¿Dónde está el portafolio?', 'es-AR'), 'es');
  assert.deepEqual(ACTION_TARGETS['language.set'], languageIds);
});

test('profile, dossier, Arcade and Lab data have Spanish text and preserve editorial gaps', async () => {
  const profile = JSON.parse(await readFile(new URL('../src/data/perfil.json', import.meta.url), 'utf8'));
  function checkData(value) {
    if (!value || typeof value !== 'object') return;
    if (typeof value.pt === 'string' && typeof value.en === 'string') assert.ok(value.es?.trim(), value.en);
    Object.values(value).forEach(checkData);
  }
  checkData(profile);
  checkData(LAB_MODES);
  for (const [id, dossier] of Object.entries(projectDossiers)) {
    assert.deepEqual(Object.keys(localizedDossier(id, 'es-419')), Object.keys(localizedDossier(id, 'pt')));
    for (const field of dossierFields) if (dossier[field]) assert.ok(dossier[field].es.trim(), `${id}.${field}`);
    for (const node of dossier.blueprint) assert.ok(node[3]?.trim(), node[0]);
  }
  const gameCopy = Object.values(games).flatMap(game => [game.tag, game.description, game.rules, game.controls, game.tip, ...Object.values(game.metrics)]);
  for (const labels of [...Object.values(difficultyName), ...gameCopy]) assert.ok(labels[2]?.trim(), labels[1]);
});

test('Spanish examples localize their instructions and keep existing drafts on a language switch', () => {
  let language = 'es';
  const lab = createLaboratory({ uiLanguage: () => language });
  assert.match(lab.getSnapshot().code, /Modifica la rutina/);
  assert.match(lab.getSnapshot().code, /repeticoes_busca/);
  const spanishCode = lab.getSnapshot().code;
  lab.setCode(spanishCode + '\n# borrador');
  language = 'en';
  lab.select({ example: 'free' });
  assert.match(lab.getSnapshot().code, /Hello, world!/);
  lab.select({ example: 'bro-fit' });
  assert.match(lab.getSnapshot().code, /# borrador/);
  language = 'es';
  lab.select({ language: 'java', example: 'cart' });
  assert.match(lab.getSnapshot().code, /class Main/);
  assert.match(lab.getSnapshot().code, /CARRITO \| Factura/);
});
