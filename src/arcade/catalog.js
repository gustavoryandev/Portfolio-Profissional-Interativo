export const difficulties = ['easy', 'medium', 'hard'];
export const difficultyName = {
  easy: ['Fácil', 'Easy', "Fácil"], medium: ['Normal', 'Medium', "Medio"], hard: ['Difícil', 'Hard', "Difícil"],
};

export const games = {
  snake: {
    name: 'Snake', color: '#78e7a3', tag: ['Reflexos', 'Reflexes', "Reflejos"], difficulty: 'easy', target: 120,
    description: ['Colete energia e faça a serpente crescer sem tocar nas paredes ou no próprio corpo.', 'Collect energy and grow your snake without hitting walls or your own tail.', "Recolecta energía y haz crecer la serpiente sin tocar las paredes ni su propio cuerpo."],
    rules: ['Cada energia vale 10 pontos. A serpente acelera conforme cresce. Você pode virar para os lados, mas não voltar na direção oposta.', 'Each pickup is worth 10 points. The snake speeds up as it grows. You can turn left or right, but you cannot reverse direction.', "Cada carga de energía vale 10 puntos. La serpiente se acelera a medida que crece. Puedes girar a la izquierda o a la derecha, pero no puedes revertir la dirección."],
    controls: ['Use as setas ou WASD. No celular, use o direcional ou deslize no tabuleiro.', 'Use arrow keys or WASD. On mobile, use the directional pad or swipe on the board.', "Usa las flechas o WASD. En el celular, usa los controles en pantalla o desliza el dedo por el tablero."],
    tip: ['Faça voltas largas e deixe uma rota de fuga antes de alcançar a próxima energia.', 'Take wide turns and leave an escape route before reaching the next pickup.', "Haz giros amplios y deja una salida antes de tomar la próxima carga de energía."],
    metrics: { food: ['Energias', 'Pickups', "Cargas"] },
  },
  pong: {
    name: 'Pong', color: '#72d6ff', tag: ['Duelo', 'Duel', "Duelo"], difficulty: 'easy', target: 7,
    description: ['Rebata a bola e marque sete pontos antes da CPU.', 'Return the ball and score seven points before the CPU.', "Devuelve la pelota y anota siete puntos antes de la CPU."],
    rules: ['Você controla a raquete da esquerda. A bola acelera a cada rebatida e muda de ângulo conforme o ponto de contato. Cada bola que passa pela raquete adversária vale um ponto.', 'You control the left paddle. The ball speeds up with each return and changes angle depending on where it hits the paddle. Each ball past the opposing paddle earns one point.', "Controlas la paleta izquierda. La pelota se acelera con cada golpe y cambia de ángulo según dónde impacte. Cada pelota que supera la paleta rival vale un punto."],
    controls: ['Use ↑/↓ ou W/S, mova o mouse sobre a quadra ou arraste o dedo nela. Os botões ↑/↓ também movem a raquete.', 'Use ↑/↓ or W/S, move the mouse over the court, or drag your finger on it. The ↑/↓ buttons also move the paddle.', "Usa ↑/↓ o W/S, mueve el mouse por la cancha o arrastra el dedo sobre ella. Los botones ↑/↓ también mueven la paleta."],
    tip: ['A ponta da raquete muda o ângulo do rebote. Alterne seus ataques entre os cantos.', 'The paddle tip changes the rebound angle. Alternate your shots between the corners.', "El extremo de la paleta cambia el ángulo del rebote. Alterna tus tiros entre las esquinas."],
    metrics: { opponent: ['Pontos da CPU', 'CPU points', "Puntos de CPU"], rally: ['Maior troca', 'Longest rally', "Intercambio más largo"] },
  },
  frogger: {
    name: 'Frogger', color: '#f6bf72', tag: ['Travessia', 'Crossing', "Cruce"], difficulty: 'medium', target: 900,
    description: ['Atravesse estradas e rios para ocupar cinco abrigos antes que o tempo acabe.', 'Cross roads and rivers to reach five shelters before time runs out.', "Cruza caminos y ríos para ocupar cinco refugios antes de que se agote el tiempo."],
    rules: ['Desvie dos carros e use os troncos para cruzar o rio. Cada chegada a um abrigo livre reinicia o cronômetro. Preencha os cinco para avançar. Se o tempo acabar, você perde uma vida.', 'Dodge traffic and ride logs across the river. Reaching an empty shelter resets the timer. Fill all five to advance. Running out of time costs a life.', "Esquiva el tráfico y usa los troncos para cruzar el río. Llegar a un refugio libre reinicia el reloj. Ocupa los cinco para avanzar. Si se agota el tiempo, pierdes una vida."],
    controls: ['Use as setas, WASD, o direcional na tela ou deslize no tabuleiro para saltar uma casa.', 'Use arrow keys, WASD, the on-screen directional pad, or swipe on the board to hop one tile.', "Usa las flechas, WASD, los controles en pantalla o desliza el dedo sobre el tablero para saltar una casilla."],
    tip: ['Espere na margem por um tronco que vá na direção do abrigo desejado.', 'Wait on the bank for a log heading toward your target shelter.', "Espera en la orilla hasta que pase un tronco en dirección al refugio que buscas."],
    metrics: { homes: ['Abrigos', 'Shelters', "Refugios"], timeouts: ['Tempos esgotados', 'Timeouts', "Tiempos agotados"] },
  },
  maze: {
    name: 'Pulse Maze', color: '#ffc768', aliases: ['pac man', 'pacman'], tag: ['Labirinto', 'Maze', "Laberinto"], difficulty: 'hard', target: 900,
    description: ['Limpe três labirintos. Use orbes de energia para virar o jogo contra os guardiões.', 'Clear three mazes. Use energy orbs to turn the tables on the sentinels.', "Supera tres laberintos. Usa los orbes de energía para tomar la ventaja frente a los guardianes."],
    rules: ['Recolha todos os pulsos para avançar. Os quatro guardiões saem da base aos poucos. Um orbe grande permite capturá-los por alguns segundos. Fora desse efeito, o contato custa uma vida.', 'Collect every pulse to advance. The four sentinels leave their home in stages. A large orb lets you catch them for a few seconds. Otherwise, contact costs a life.', "Recolecta todos los pulsos para avanzar. Los cuatro guardianes salen de la base poco a poco. Un orbe grande te permite atraparlos durante unos segundos. Fuera de ese efecto, el contacto te cuesta una vida."],
    controls: ['Use as setas, WASD, o direcional na tela ou deslize para preparar a próxima curva.', 'Use arrow keys, WASD, the on-screen directional pad, or swipe to queue the next turn.', "Usa las flechas, WASD, los controles en pantalla o desliza el dedo para preparar el próximo giro."],
    tip: ['Guarde um orbe para quando os guardiões fecharem duas saídas. Depois de comê-los, eles voltam à base.', 'Save an orb for when sentinels cut off two exits. After you catch them, they return to base.', "Guarda un orbe para cuando los guardianes bloqueen dos salidas. Después de atraparlos, vuelven a la base."],
    metrics: { pellets: ['Pulsos', 'Pulses', "Pulsos"], sentinels: ['Guardiões', 'Sentinels', "Guardianes"] },
  },
  blocks: {
    name: 'Orbit Blocks', color: '#c7a3ff', aliases: ['tetris'], tag: ['Puzzle', 'Puzzle', "Rompecabezas"], difficulty: 'medium', target: 1500,
    description: ['Encaixe sete tipos de blocos e limpe 40 linhas antes de atingir o topo.', 'Fit seven types of blocks and clear 40 lines before reaching the top.', "Encaja siete tipos de bloques y elimina 40 líneas antes de llegar al tope."],
    rules: ['Complete uma linha para removê-la. A sombra mostra onde a peça vai cair, e a reserva pode ser usada uma vez por peça. Se uma nova peça não couber no topo, a partida acaba.', 'Complete a row to clear it. The ghost shows where the piece will land, and hold can be used once per piece. The game ends if a new piece cannot fit at the top.', "Completa una fila para eliminarla. La sombra muestra dónde caerá la pieza. Puedes usar la reserva una vez por pieza. Si la siguiente pieza no cabe arriba, termina la partida."],
    controls: ['←/→ ou A/D move, ↓/S desce, ↑/W/X gira, Z gira ao contrário, Espaço solta e C guarda. No celular, use o direcional e os botões abaixo do tabuleiro.', '←/→ or A/D moves, ↓/S soft drops, ↑/W/X rotates, Z rotates the other way, Space hard drops, and C holds. On mobile, use the pad and buttons below the board.', "←/→ o A/D para mover, ↓/S para bajar, ↑/W/X para girar y Z para girar al revés. Espacio suelta la pieza y C la guarda. En el celular, usa los controles debajo del tablero."],
    tip: ['Use a sombra para prever o encaixe. Guarde a peça longa para quando tiver um poço de quatro linhas.', 'Use the ghost to check placement. Hold the long piece until you have a four-line well.', "Usa la sombra para anticipar dónde encajará la pieza. Guarda el bloque largo hasta tener un hueco de cuatro líneas."],
    metrics: { lines: ['Linhas', 'Lines', "Líneas"], tetrises: ['Quadras', 'Four-line clears', "Remociones de cuatro líneas"] },
  },
};

export const gameIds = Object.keys(games);
export const isGame = value => typeof value === 'string' && Object.hasOwn(games, value);
export const arcadeHref = (game, challenge = false) => '/chat?arcade='
  + (isGame(game) ? game + (challenge ? '&challenge=1' : '') : '1');
