import test from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';
import profile from '../../src/data/perfil.json' with { type: 'json' };
import { localizedDossier, projectDossiers } from '../../src/data/projectDossiers.js';
import { projectContext, projectsForQuestion } from '../../server/projectContext.js';
import es from '../../src/i18n/es.json' with { type: 'json' };

process.env.DOTENV_CONFIG_QUIET = 'true';
const originalApiKey = process.env.GEMINI_API_KEY;
process.env.GEMINI_API_KEY = 'isolated-regression-fixture';
let mockAdapter;
const originalAdapter = axios.defaults.adapter;
axios.defaults.adapter = config => {
  if (!mockAdapter) throw new Error('Unexpected integration request');
  return mockAdapter(config);
};
const { default: handler } = await import('../../api/chat.js');
axios.defaults.adapter = originalAdapter;

function response() {
  return {
    code: 200,
    headers: {},
    status(code) { this.code = code; return this; },
    setHeader(name, value) { this.headers[name] = value; },
    json(body) { this.body = body; return this; },
  };
}

test('typed dossier questions send the selected facts in all three languages on both surfaces', async () => {
  const originalFetch = globalThis.fetch;
  let generationRequest;
  mockAdapter = async config => ({
    status: 200,
    config,
    data: { models: [{ name: 'models/gemini-3.8-flash', supportedGenerationMethods: ['generateContent'] }] },
  });
  globalThis.fetch = async (_url, options) => {
    generationRequest = JSON.parse(options.body);
    return Response.json({ candidates: [{
      content: { role: 'model', parts: [{ text: 'Fixture response.' }] },
      finishReason: 'STOP',
    }] });
  };

  try {
    for (const [id, pt, en, es] of [
      ['car-rental', 'Qual o escopo da migração do ROTA?', 'What is the scope of the ROTA migration?', '¿Cuál fue el alcance de la migración de ROTA?'],
      ['snakepy', 'Qual foi a contribuição individual de Gustavo no SnakePy?', 'What did Gustavo contribute to SnakePy?', '¿Cuál fue la contribución de Gustavo a SnakePy?'],
      ['geosolar-platform', 'Quais telas foram desenvolvidas no GEOSOLAR?', 'Which screens were built for GEOSOLAR?', '¿Qué pantallas desarrolló el equipo para GEOSOLAR?'],
      ['geosolar', 'Como funciona o LoginPucDiaw?', 'How does LoginPucDiaw work?', '¿Cómo funciona LoginPucDiaw?'],
      ['clima-api', 'Qual é o estado atual do ClimaAPI?', 'What is the current state of ClimaAPI?', '¿Cuál es el estado actual de ClimaAPI?'],
    ]) {
      for (const lang of ['pt', 'en', 'es']) for (const surface of ['compact', 'full']) {
        generationRequest = null;
        const question = { pt, en, es }[lang];
        const res = response();
        await handler({ method: 'POST', body: { userMessage: question, lang, surface, appearance: { theme: 'la-casa-de-papel-dark' }, chatHistory: [] } }, res);
        assert.equal(res.code, 200);
        assert.equal(res.body.response, 'Fixture response.');
        assert.deepEqual(generationRequest.contents.at(-1).parts, [{ text: question }]);
        const instruction = generationRequest.systemInstruction.parts[0].text;
        if (lang === 'es') assert.match(instruction, /Respond in neutral Latin American Spanish by default/);
        assert.ok(instruction.includes(JSON.stringify(profile.bio[lang])));
        for (const other of ['pt', 'en', 'es'].filter(id => id !== lang)) {
          assert.ok(!instruction.includes(JSON.stringify(profile.bio[other])));
        }
        for (const [otherId, dossier] of Object.entries(projectDossiers)) {
          assert.equal(instruction.includes(dossier.problem[lang]), otherId === id, otherId);
        }
        for (const fact of Object.values(localizedDossier(id, lang))) assert.ok(instruction.includes(fact));
        if (id === 'geosolar-platform') {
          const project = profile.projetos.find(entry => entry.id === id);
          assert.ok(instruction.includes(project.demoUrl) && instruction.includes(project.githubUrl));
        }
        assert.match(instruction, /Perguntas sobre um projeto específico ou teoria de programação não autorizam o card/);
      }
    }
  } finally {
    globalThis.fetch = originalFetch;
    process.env.GEMINI_API_KEY = originalApiKey ?? '';
    mockAdapter = undefined;
  }
});

test('project selection covers all catalog languages, comparisons and scoped follow-ups', () => {
  const projects = profile.projetos;
  assert.equal(projects.length, 16);
  assert.deepEqual(projects.map(p => p.id).sort(), Object.keys(projectDossiers).sort());
  const select = (question, previous = '') => projectsForQuestion(projects, question, previous).map(p => p.id);
  for (const p of projects) for (const lang of ['pt', 'en', 'es']) assert.deepEqual(select(p.titulo[lang]), [p.id]);
  assert.deepEqual(select('Compare SnakePy and ROTA.').sort(), ['car-rental', 'snakepy']);
  assert.deepEqual(select('E qual foi a contribuição?', 'Conte sobre o SnakePy'), ['snakepy']);
  assert.deepEqual(select('How does it work?', 'Tell me about SnakePy'), ['snakepy']);
  assert.deepEqual(select('¿Cuál fue el aporte individual?', 'Háblame de GEOSOLAR'), ['geosolar-platform']);
  assert.deepEqual(select('Como funciona o projeto em Pygame?'), ['snakepy']);
  assert.deepEqual(select('Qual a arquitetura do projeto Java?', 'Conte sobre o SnakePy'), []);
  assert.deepEqual(select('Explain recursion.', 'Conte sobre o SnakePy'), []);
  assert.deepEqual(select('O que é uma frota?'), []);
  assert.equal(projectContext([], 'pt'), '');
  assert.ok(!projectContext(projects, 'en').includes(projectDossiers.snakepy.problem.en));
});

test('a provider outage identifies the local dossier in three languages without reporting model generation', async t => {
  const original = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';
  t.after(() => { process.env.GEMINI_API_KEY = original ?? ''; });
  const res = response();
  await handler({ method: 'POST', body: { userMessage: 'What did Gustavo contribute to SnakePy?', surface: 'compact', lang: 'en', stream: true, streamRetry: true } }, res);
  assert.equal(res.body.degraded, true);
  assert.equal(res.body.model, undefined);
  for (const lang of ['pt', 'en', 'es']) {
    assert.ok(res.body.localizedText[lang].includes(projectDossiers.snakepy.contribution[lang]));
    assert.ok(res.body.localizedText[lang].includes(projectDossiers.snakepy.contributionSource));
  }
  assert.equal(res.body.response, res.body.localizedText.en);
});

test('Spanish personas, chess, contact and explicit language requests resolve deterministically', async () => {
  for (const [theme, dimension, surface, catalog, persona] of [
    ['rick-morty', 'lab', 'compact', 'rick', 'meeseeks'],
    ['rick-morty', 'lab', 'full', 'rick', 'birdperson'],
    ['rick-morty', 'corrupted', 'full', 'rick', 'poopybutthole'],
    ['rick-morty', 'beyond-curve', 'compact', 'rick', 'evil-rick'],
    ['rick-morty', 'beyond-curve', 'full', 'rick', 'evil-morty'],
    ['la-casa-de-papel-dark', undefined, 'compact', 'heistPersonas', 'berlin'],
    ['la-casa-de-papel-light', undefined, 'full', 'heistPersonas', 'professor'],
  ]) {
    const res = response();
    const userMessage = persona === 'poopybutthole' ? '¿Quién es el Sr. Pantalones de Popó?' : '¿Quién eres?';
    await handler({ method: 'POST', body: { userMessage, lang: 'es-CO', appearance: { theme, dimension }, surface } }, res);
    assert.equal(res.body.response, es[catalog][persona].identity, persona);
    assert.equal(res.body.model, undefined);
  }
  for (const [userMessage, pattern] of [
    ['Quiero jugar ajedrez', /¡Juguemos!\n\[CHESS_GAME\]/],
    ['¿Cómo puedo contactar a Gustavo?', /comunicarte con Gustavo.*\n\[CONTACT_FORM\]/],
    ['Responde en inglés: ¿Quién es Gustavo?', /is pursuing/],
  ]) {
    const res = response();
    await handler({ method: 'POST', body: { userMessage, lang: 'es-419', surface: 'full' } }, res);
    assert.equal(res.code, 200);
    assert.match(res.body.response, pattern);
    assert.equal(res.body.model, undefined);
  }
});
