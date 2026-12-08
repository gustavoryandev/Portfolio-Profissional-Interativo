import test from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';
import profile from '../../src/data/perfil.json' with { type: 'json' };
import { localizedDossier, projectDossiers } from '../../src/data/projectDossiers.js';
import { projectContext, projectsForQuestion } from '../../server/projectContext.js';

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

test('typed dossier questions send only the requested editorial facts in either language on either surface', async () => {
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
    for (const [id, pt, en] of [
      ['car-rental', 'Qual o escopo da migração do ROTA?', 'What is the scope of the ROTA migration?'],
      ['snakepy', 'Qual foi a contribuição individual de Gustavo no SnakePy?', 'What did Gustavo contribute to SnakePy?'],
      ['geosolar-platform', 'Quais telas foram desenvolvidas no GEOSOLAR?', 'Which screens were built for GEOSOLAR?'],
      ['geosolar', 'Como funciona o LoginPucDiaw?', 'How does LoginPucDiaw work?'],
      ['clima-api', 'Qual é o estado atual do ClimaAPI?', 'What is the current state of ClimaAPI?'],
    ]) {
      for (const lang of ['pt', 'en']) for (const surface of ['compact', 'full']) {
        generationRequest = null;
        const question = lang === 'en' ? en : pt;
        const res = response();
        await handler({ method: 'POST', body: { userMessage: question, lang, surface, appearance: { theme: 'la-casa-de-papel-dark' }, chatHistory: [] } }, res);
        assert.equal(res.code, 200);
        assert.equal(res.body.response, 'Fixture response.');
        assert.deepEqual(generationRequest.contents.at(-1).parts, [{ text: question }]);
        const instruction = generationRequest.systemInstruction.parts[0].text;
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

test('project selection covers both catalog languages, comparisons and scoped follow-ups', () => {
  const projects = profile.projetos;
  assert.equal(projects.length, 16);
  assert.deepEqual(projects.map(p => p.id).sort(), Object.keys(projectDossiers).sort());
  const select = (question, previous = '') => projectsForQuestion(projects, question, previous).map(p => p.id);
  for (const p of projects) for (const lang of ['pt', 'en']) assert.deepEqual(select(p.titulo[lang]), [p.id]);
  assert.deepEqual(select('Compare SnakePy and ROTA.').sort(), ['car-rental', 'snakepy']);
  assert.deepEqual(select('E qual foi a contribuição?', 'Conte sobre o SnakePy'), ['snakepy']);
  assert.deepEqual(select('How does it work?', 'Tell me about SnakePy'), ['snakepy']);
  assert.deepEqual(select('Como funciona o projeto em Pygame?'), ['snakepy']);
  assert.deepEqual(select('Qual a arquitetura do projeto Java?', 'Conte sobre o SnakePy'), []);
  assert.deepEqual(select('Explain recursion.', 'Conte sobre o SnakePy'), []);
  assert.deepEqual(select('O que é uma frota?'), []);
  assert.equal(projectContext([], 'pt'), '');
  assert.ok(!projectContext(projects, 'en').includes(projectDossiers.snakepy.problem.en));
});

test('a provider outage identifies the local dossier in both languages without reporting model generation', async t => {
  const original = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';
  t.after(() => { process.env.GEMINI_API_KEY = original ?? ''; });
  const res = response();
  await handler({ method: 'POST', body: { userMessage: 'What did Gustavo contribute to SnakePy?', surface: 'compact', lang: 'en', stream: true, streamRetry: true } }, res);
  assert.equal(res.body.degraded, true);
  assert.equal(res.body.model, undefined);
  for (const lang of ['pt', 'en']) {
    assert.ok(res.body.localizedText[lang].includes(projectDossiers.snakepy.contribution[lang]));
    assert.ok(res.body.localizedText[lang].includes(projectDossiers.snakepy.contributionSource));
  }
  assert.equal(res.body.response, res.body.localizedText.en);
});
