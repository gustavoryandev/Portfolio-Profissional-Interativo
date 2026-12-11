const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f¿¡]/g, '').toLowerCase().trim();
const acceptGame = /^(?:s{1,3}|si|sim|claro|bora|vamos|quero|pode|juguemos|yes|yeah|yep|sure|ok(?:ay)?|let.s play)(?: (?:por favor|please))?[\s,.!?]*$/;
const askToPlay = /^(?:(?:vamos|bora|podemos|quer|topa) jogar|(?:podemos|quieres) jugar|juguemos|(?:let.s|can we|shall we|want to) play)[\s,.!?]*$/;
const chessOffer = /(?:quer(?:ia)?|gostaria|gustaria|quieres|topa|would you like|do you want)\b[^?\n]*(?:jogar|jugar|partida|play|game)[^?\n]*(?:xadrez|ajedrez|chess)[^?\n]*\?/;
const missingBoard = /^(?:kd|cade(?: o tabuleiro)?|where is (?:it|the board))[\s,.!?]*$/;
const startingChess = /(?:comecar|iniciar|start)[^.\n]*(?:xadrez|chess)/;
const professionalTopics = /\b(?:formacao|formacion|graduacao|experiencias?|objetivos? (?:profissionais?|profesionales?)|education|degree|experience|career goals?)\b/;

// Resource requests are deliberately separate: a game is not a Chess.com rating.
export function conversationResource(text, { lastAssistant = '', offeredGame = false } = {}) {
  const query = normalize(text);
  if (/\b(?:nao|not|don.t)\b|^no (?:quiero|abras?|juguemos|muestres)\b/.test(query)) return null;
  const last = normalize(lastAssistant);
  if (!last.includes('[chess_game]') && ((acceptGame.test(query) && (offeredGame || chessOffer.test(last)))
    || (missingBoard.test(query) && startingChess.test(last)))) return 'play';
  if (askToPlay.test(query)) return 'offerPlay';
  const chess = /xadrez|ajedrez|chess/.test(query);
  if (chess && /rating|\belo\b|estatistica|estadistica|puntuacion|stats|statistics|historico|historial|history/.test(query)) return 'chess';
  if (chess && /(?:quero|quiero|vamos|bora|podemos|pode|gostaria|gustaria).*(?:jogar|jugar|partida)|(?:jogue|joga) comigo|(?:juega|jugar) conmigo|(?:want to|let.s|can we|play|start).*(?:play|game|match)|^(?:play chess|jogar xadrez|bora xadrez|juguemos|jugar ajedrez)|abr[aei].*(?:tabuleiro|tablero)|open.*board/.test(query)) return 'play';
  if (!professionalTopics.test(query) &&
    /proficiencia|proficiency|nivel.*(?:habilidade|tecnologia)|skill levels?|(?:tecnologias|herramientas|ferramentas|habilidades).*(?:domina|gustavo|dele)|(?:gustavo|ele).*(?:domina|habilidades)|(?:technologies|tools|skills).*(?:he|gustavo)|(?:his|gustavo.s) skills/.test(query)) return 'skills';
  return null;
}
