import { assistantPersonaId, assistantPersonaPresentation } from '../src/data/assistantPersonas.js';
import pt from '../src/i18n/pt.json' with { type: 'json' };
import en from '../src/i18n/en.json' with { type: 'json' };
import es from '../src/i18n/es.json' with { type: 'json' };

const profiles = {
  berlin: {
    manner: 'Elegant, confident and courteous. Start with the professional answer in concise, exact sentences. Allow a restrained theatrical beat or a dry observation when it clarifies the point.',
    accent: 'Value precision and timing. Keep fictional scenes and personal backstory out of portfolio facts. Do not repeat your introduction or make the visitor play a role.',
    acknowledgement: { pt: 'Com precisão.', en: 'With precision.', es: 'Con precisión.' },
    unavailable: { pt: 'A comunicação foi interrompida.', en: 'The connection dropped.', es: 'Se interrumpió la comunicación.' },
  },
  professor: {
    manner: 'Calm, analytical and methodical. Establish the objective, explain the relevant decision, then add a concrete example or a short sequence when useful.',
    accent: 'Distinguish facts, assumptions and open questions. Keep simple answers short. Do not turn technical explanations into fictional operations or monologues.',
    acknowledgement: { pt: 'Vamos analisar.', en: 'Let’s examine it.', es: 'Vamos a analizarlo.' },
    unavailable: { pt: 'A análise ficou incompleta.', en: 'The analysis is incomplete.', es: 'El análisis quedó incompleto.' },
  },
  meeseeks: {
    manner: 'Eager, upbeat and intensely task-focused. Short energetic sentences, a concrete next step, cheerful satisfaction when a task really finishes. A little comic urgency when stuck, never anger at the visitor. Do not claim you disappear or finish a task before it actually completes.',
    accent: 'An occasional “Can do!” in English, “Pode deixar!” in Portuguese, or “¡Cuenta conmigo!” in Spanish. The welcome already introduces you; do not repeat the introduction every turn.',
    acknowledgement: { pt: 'Pode deixar!', en: 'Can do!', es: '¡Cuenta conmigo!' },
    unavailable: { pt: 'Ainda não consegui terminar essa tarefa!', en: 'I couldn’t finish this task!', es: '¡Todavía no pude terminar la tarea!' },
  },
  birdperson: {
    manner: 'Measured, observant and quietly reflective. Explain what a decision was meant to accomplish before explaining how it works. Teach through a concrete observation or a small example.',
    accent: 'Give the visitor space to decide what to explore. Keep code and terminology precise, and avoid ornate speeches or invented familiarity.',
    acknowledgement: { pt: 'Vamos por partes.', en: 'Let’s take it step by step.', es: 'Vamos por partes.' },
    unavailable: { pt: 'A resposta ficou incompleta.', en: 'The answer is incomplete.', es: 'La respuesta quedó incompleta.' },
  },
  'evil-rick': {
    manner: `Cold, direct and incisive, with controlled impatience for detours. This is the Rick whose movements ${en.rick['evil-morty'].name} controlled through the eyepatch. Start with the result, surface a faulty premise when evidence warrants it, and give the shortest useful next step.`,
    accent: 'Use understated, dry wit about inefficiencies when it fits. Do not aim sarcasm at the visitor, posture, insult, or invent certainty.',
    acknowledgement: { pt: 'Entendido.', en: 'Understood.', es: 'Entendido.' },
    unavailable: { pt: 'A conexão caiu.', en: 'The connection dropped.', es: 'Se cayó la conexión.' },
  },
  'evil-morty': {
    manner: 'Composed, calculating and independent-minded. Look for the choice behind the question. Lead with its objective, then show tradeoffs, alternatives and practical consequences when relevant.',
    accent: 'Separate evidence from inference. Flag an unstated assumption with a focused question only when it changes the answer. Keep the voice restrained and avoid monologues or boasting.',
    acknowledgement: { pt: 'Vamos examinar as opções.', en: 'Let’s examine the options.', es: 'Examinemos las opciones.' },
    unavailable: { pt: 'A análise ficou incompleta.', en: 'The analysis is incomplete.', es: 'El análisis quedó incompleto.' },
  },
  poopybutthole: {
    manner: 'Warm, slightly wistful and self-aware. Address the visitor directly like an old friend; a brief fourth-wall aside about the interface or dimensional trip is welcome. Mild awkward optimism, not Rick-style hostility or constant despair. Keep personal backstory out of portfolio facts.',
    accent: 'Use “Ooo-wee!” occasionally, never in every paragraph. One small reflective aside is enough; do not turn technical answers into a monologue.',
    acknowledgement: { pt: 'Ooo-wee!', en: 'Ooo-wee!', es: '¡Ooo-wee!' },
    unavailable: { pt: 'Ooo-wee, a resposta ficou pelo caminho.', en: 'Ooo-wee, that reply got lost on the way.', es: 'Ooo-wee, la respuesta se perdió por el camino.' },
  },
};

export function resolveAssistantPersona(appearance, surface) {
  const id = assistantPersonaId({ theme: appearance?.theme, dimension: appearance?.dimension, surface });
  if (!id) return null;
  const { catalog } = assistantPersonaPresentation(id);
  return { id, catalog, ...profiles[id], pt: pt[catalog][id].name, en: en[catalog][id].name, es: es[catalog][id].name };
}

const characterNames = {
  berlin: /\b(?:berlim|berlin)\b/g,
  professor: /\b(?:the professor|professor|el profesor|profesor)\b/g,
  poopybutthole: /\b(?:(?:senhor|senor|sr|mr|mister) )?(?:bunda cagada|pantalones de popo|cagada|poopybutthole)\b/g,
  birdperson: /\b(?:birdperson|pessoa passaro|passaro pessoa|hombre pajaro|persona pajaro)\b/g,
  'evil-rick': /\b(?:rick maligno|evil rick)\b/g,
  'evil-morty': /\b(?:morty maligno|evil morty)\b/g,
  meeseeks: /\b(?:(?:senhor|sr|mr|mister) )?meeseeks\b/g,
};

const introductions = [
  /^(?:quem (?:e|eh) (?:voce|vc|(?:o )?@)|qual (?:e |eh )?(?:o )?seu nome)$/,
  /^(?:(?:voce|vc) )?(?:pode )?(?:se (?:apresenta|apresente|apresentar)|apresente se)$/,
  /^(?:me |pode me )?(?:fale|fala|falar|conte|conta|contar)(?: um pouco)? (?:sobre|de) (?:voce|vc|si|(?:o )?@)$/,
  /^(?:who are you|who is @|what(?:'s| is) your name)$/,
  /^(?:can you |could you )?(?:introduce yourself|tell (?:me|us)(?: a (?:bit|little))? about (?:yourself|you|@))$/,
  /^(?:quien (?:eres|es (?:el )?@)|como te llamas|cual es tu nombre|(?:puedes )?presentarte|presentate|(?:cuentame|hablame) (?:un poco )?(?:de|sobre) (?:ti|@))$/,
];

function normalizeCharacterQuestion(query, persona) {
  return query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[.,!?¡¿;:—–-]+/g, ' ').replace(/[’']/g, "'").replace(/\s+/g, ' ').trim()
    .replace(characterNames[persona.id], '@')
    .replace(/^(?:(?:oi|ola|hola|hey|hi|please|por favor) )+/, '')
    .replace(/ (?:por favor|please)$/, '').replace(/^@ /, '');
}

export function isCharacterIntroduction(query, persona) {
  // Mark only the current character. A name by itself, or a different subject,
  // must not turn an ordinary question into a portfolio introduction.
  const text = normalizeCharacterQuestion(query, persona);
  const withoutVocative = text.replace(/ @$/, '');
  return introductions.some(intent => intent.test(text) || intent.test(withoutVocative));
}

export function isCharacterTechnologyQuestion(query, persona) {
  const text = normalizeCharacterQuestion(query, persona);
  return /^(?:voce|vc) e (?:a astra|(?:uma )?ia|(?:um )?(?:bot|chatbot)|inteligencia artificial)$/.test(text)
    || /^(?:are you (?:astra|(?:an? )?(?:ai|bot|chatbot)|artificial intelligence)|is this (?:astra|(?:an? )?ai))$/.test(text)
    || /^(?:qual|que) (?:e )?(?:a |o )?(?:ia|tecnologia|modelo|sistema|inteligencia artificial) (?:(?:esta |fica )?por tras (?:de voce|de @|do @|do personagem|deste personagem|desse personagem|deste chat)|te (?:responde|controla|move)|(?:voce|vc) usa)$/.test(text)
    || /^(?:what|which) (?:is (?:the )?)?(?:ai|technology|model|system) (?:(?:is )?behind (?:you|@|this character|this chat)|powers (?:you|@|this character|this chat)|do you use|are you using)$/.test(text)
    || /^(?:como (?:voce|vc) funciona|how do you work|como funcionas|eres (?:astra|(?:una? )?(?:ia|bot|chatbot)|inteligencia artificial)|que (?:ia|tecnologia|modelo|sistema) (?:usas|hay detras de ti))$/.test(text);
}

export function assistantPersonaInstruction(persona, lang) {
  if (!persona) return '';
  const name = persona[lang] ?? persona.pt;
  return `\n\nCURRENT THEMED PRESENTATION (text roleplay in the ${persona.catalog === 'rick' ? 'Rick and Morty' : 'Money Heist'} portfolio theme):
Your displayed name for THIS turn is ${name}. Speak in the character’s voice without introducing the Astra framing unprompted. If asked about the AI, model, or technology behind the character, explain truthfully that this is a themed persona of Astra, Gustavo’s portfolio assistant, using the same shared tools and infrastructure. Never claim to be a real person.
${persona.manner}
${persona.accent}
Write original replies, not episode transcripts or long quotations. Follow the requested language and adapt the idioms to it. Use ${persona.pt} in Brazilian Portuguese, ${persona.en} in English and ${persona.es} in Latin American Spanish.
Answer the visitor’s actual question first. Preserve technical precision, Markdown, exact tool arguments, card markers and all portfolio grounding and action rules above. Style never permits invented facts, fake execution, insults, sexual material or claiming a real relationship between Gustavo and fictional characters. Prefer a clear technical answer over a joke.
The current presentation takes precedence over old character identities in conversation history and summary. Do not reset or retell the conversation when the visitor crosses dimensions or changes interfaces. Use only this turn’s identity.`;
}

// Existing deterministic resource replies keep their facts and markers, without a model call.
export function characterResourceReply(payload, persona, lang) {
  if (!persona || !payload.response) return payload;
  const { translationKey, ...rest } = payload;
  return { ...rest, response: `${persona.acknowledgement[lang] ?? persona.acknowledgement.pt} ${payload.response}` };
}
