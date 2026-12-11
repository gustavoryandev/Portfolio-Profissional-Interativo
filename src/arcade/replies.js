import { languageIndex } from '../i18n/languages.js';
import { arcadeHref, difficultyName, gameIds, games, isGame } from './catalog.js';
import { formatTime, getRecords } from './records.js';

export async function answerArcade(intent, { language, en, compact, session, openArcade }) {
  const lang = languageIndex(language ?? (en ? 'en' : 'pt'));
  const tr = (pt, en, es) => [pt, en, es][lang];
  const records = getRecords();
  const game = isGame(intent.game) ? games[intent.game] : null;
  const state = compact ? null : session?.getState();
  const link = (text, id, challenge) => ({ text, arcadeLink: arcadeHref(id, challenge) });
  const names = gameIds.map(id => games[id].name).join(', ');
  const personalBests = ids => ids.map(id => games[id].name + ' · ' + records.games[id].best).join('\n');

  if (intent.info === 'catalog') return link(tr('Jogos do Astra Arcade\n', 'Astra Arcade games\n', "Astra Juegos de Arcade\n") + names);
  if (intent.info === 'recommend') {
    const id = intent.game ?? records.favorite ?? 'snake';
    const suggested = games[id];
    return link(tr('Minha sugestão é ', 'I recommend ', "Recomiendo ") + suggested.name + '. ' + suggested.description[lang], id);
  }
  if (intent.info === 'help') {
    if (!game) return link(tr('Escolha um jogo para ver os controles. Temos ', 'Choose a game to see its controls. We have ', "Elegir un juego para ver sus controles. ") + names);
    return link([game.description[lang], game.rules?.[lang], game.controls[lang], game.tip[lang]].filter(Boolean).join('\n\n'), intent.game);
  }
  if (intent.info === 'records') {
    return { text: tr('Recordes salvos neste navegador\n', 'Personal bests saved in this browser\n', "Récords personales guardados en este navegador\n") + personalBests(game ? [intent.game] : gameIds) };
  }
  if (intent.info === 'stats') {
    const stats = game ? records.games[intent.game] : records.totals;
    const recent = records.recent.filter(run => !game || run.game === intent.game);
    const unlocked = records.achievements.filter(([, , count, target]) => count >= target).map(achievement => achievement[lang === 2 ? 4 : lang]);
    const summary = [
      tr('Partidas', 'Runs', "Partidas") + ' · ' + stats.played,
      tr('Vitórias', 'Wins', "Gana") + ' · ' + stats.wins,
      tr('Derrotas', 'Losses', "Pérdidas") + ' · ' + stats.losses,
      tr('Tempo', 'Time', "Tiempo") + ' · ' + formatTime(stats.seconds),
      records.favorite && !game && tr('Favorito', 'Favorite', "Favorito") + ' · ' + games[records.favorite].name,
      unlocked.length > 0 && tr('Conquistas', 'Achievements', "Logros") + ' · ' + unlocked.join(', '),
      recent.length > 0 && tr('Últimas pontuações', 'Latest scores', "Últimas puntuaciones") + ' · ' + recent.slice(0, 3).map(run => games[run.game].name + ' ' + run.score).join(' / '),
      !stats.played && tr('Jogue uma partida para começar a acompanhar seu desempenho.', 'Play a game to start tracking your performance.', "Juega un juego para empezar a seguir tu rendimiento."),
    ].filter(Boolean).join('\n');
    const suggested = intent.game ?? records.favorite ?? 'snake';
    const recommendation = suggested !== 'snake' || records.favorite
      ? tr('Experimente o desafio de ', 'Try the challenge for ', "Prueba el reto para ") + games[suggested].name + '.'
      : tr('Snake é um bom começo. Tente coletar doze energias para o desafio da Astra.', 'Snake is a good starting point. Try collecting twelve pickups for Astra’s challenge.', "Snake es un buen punto de partida. Trate de recoger doce pastillas para el desafío de Astra.");
    return link(summary + '\n\n' + recommendation, suggested, true);
  }
  if (compact) {
    return link(
      game ? game.name + tr(' está disponível no Astra Arcade. Abra a Astra Completa para jogar.', ' is available in Astra Arcade. Open Full Astra to play.', " está disponible en Astra Arcade. Abra Astra completo para jugar.")
        : tr('O Astra Arcade fica na Astra Completa. Lá você pode escolher um jogo e usar os controles.', 'Astra Arcade is available in Full Astra, where you can choose a game and use its controls.', "Astra Arcade está disponible en Full Astra, donde se puede elegir un juego y utilizar sus controles."),
      intent.type === 'game.start' ? intent.game : undefined, intent.challenge,
    );
  }

  if (intent.type === 'arcade.open' || intent.type === 'game.start') {
    if (!session) {
      openArcade(intent.game, intent.challenge);
      return { text: game ? tr('Abrindo ', 'Opening ', "Apertura ") + game.name + '…' : tr('Abrindo o Astra Arcade…', 'Opening Astra Arcade…', "Apertura de Astra Arcade...") };
    }
  }
  if (intent.type === 'game.getState' && state?.game) {
    const current = games[state.game];
    const labels = {
      running: tr('Em jogo', 'Playing', "Jugando"), paused: tr('Pausado', 'Paused', "Pausa"), loading: tr('Carregando', 'Loading', "Cargando"),
      ended: state.result === 'win' ? tr('Vitória', 'Victory', "Victoria") : tr('Fim de jogo', 'Game over', "Fin del juego"), error: tr('Erro ao carregar', 'Loading failed', "Ha fallado la carga"),
    };
    return { text: [
      current.name + ' · ' + labels[state.status],
      tr('Placar', 'Score', "Puntuación") + ' · ' + state.score,
      tr('Nível', 'Level', "Nivel") + ' · ' + state.level,
      state.lives !== null && tr('Vidas', 'Lives', "Vidas") + ' · ' + state.lives,
      state.timeLeft != null && tr('Tempo restante', 'Time left', "Tiempo restante") + ' · ' + state.timeLeft + 's',
      tr('Dificuldade', 'Difficulty', "Dificultad") + ' · ' + difficultyName[state.difficulty][lang],
      tr('Recorde', 'Personal best', "Récord personal") + ' · ' + state.best,
      ...Object.entries(state.metrics).map(([key, value]) => current.metrics[key][lang] + ' · ' + value),
    ].filter(Boolean).join('\n') };
  }

  const done = await session?.dispatch(intent);
  if (!done) {
    return { text: state?.game ? tr('Essa ação não está disponível no estado atual da partida.', 'That action is unavailable in the current game state.', "Esa acción no está disponible en el estado actual del juego.")
      : tr('Escolha um jogo no Astra Arcade para começar.', 'Choose a game in Astra Arcade to get started.', "Elige un juego en Astra Arcade para empezar.") };
  }
  const replies = {
    'arcade.open': tr('Astra Arcade aberto.', 'Astra Arcade is open.', "Astra Arcade está abierto."),
    'game.start': game && (intent.challenge
      ? tr('Desafio aberto. Sua meta em ', 'Challenge started. Your goal in ', "Desafío comenzó. Su meta en ") + game.name + tr(' é ', ' is ', " es ") + game.target + tr(' pontos.', ' points.', " puntos.")
      : game.name + tr(' está pronto para jogar.', ' is ready to play.', " está listo para jugar.")),
    'game.pause': tr('Partida pausada.', 'Game paused.', "Se detuvo el juego."),
    'game.resume': tr('Partida retomada.', 'Game resumed.', "Se reanuda el juego."),
    'game.restart': tr('Partida reiniciada.', 'Game restarted.', "Juego reiniciado."),
    'game.exit': tr('De volta à seleção de jogos.', 'Back to game selection.', "Volver a la selección del juego."),
    'game.setDifficulty': tr('Nova partida em ', 'New run on ', "Nueva partida en ") + (session.getState().difficulty ? difficultyName[session.getState().difficulty][lang] : '') + '.',
  };
  return { text: replies[intent.type] };
}
