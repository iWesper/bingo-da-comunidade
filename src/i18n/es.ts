import type { Messages } from './pt-PT'
import { plural } from './plural'

/**
 * Español neutro: understood in Spain and Latin America alike. Each game is a
 * "ronda", the card is a "cartón", a line is a "línea"; "tú", never "vosotros".
 */
export const es: Messages = {
  lang: 'es',

  start: {
    eyebrow: 'Bingo de la Comunidad',
    eyebrowWithPlace: (place) => `Bingo · ${place}`,
    shortcutsHint: 'Los atajos solo funcionan durante el juego. Presiona',
    shortcutsHintAfter: 'para volver a verlos.',
    play: 'Empezar el juego',
    seePrizes: 'Ver premios',
    fullscreen: 'Pantalla completa',
    version: (v) => `v${v}`,
    credit: (who) => `Creado por ${who}`,
  },

  header: {
    game: (n) => `Ronda ${n}`,
    progress: (drawn, max) => `${drawn} / ${max}`,
    draw: 'Sacar',
    drawLong: 'Sacar número',
    skip: 'Saltar',
    bingo: '¿Bingo?',
    pause: 'Pausa',
    prizes: '★ Premios',
    sound: '♪ Sonido',
    shortcuts: '? Atajos',
    controls: 'Controles del juego',
  },

  announce: {
    drawn: (n, letter) => (letter ? `Salió: ${letter} ${n}` : `Salió el número ${n}`),
  },

  polaroid: {
    waiting: 'esperando el primer número…',
    order: (n) => `el ${n}.º en salir`,
    allOut: (max) => `¡salieron los ${max}!`,
  },

  reel: {
    label: 'Números anteriores',
  },

  pause: {
    title: 'Descanso',
    subtitle: 'ya volvemos…',
    resume: (game) => `Volver a la ronda ${game}`,
    prizes: 'Premios',
    undoLast: 'Deshacer el último',
    newGame: 'Nueva ronda',
    reset: 'Volver a empezar',
    fullscreen: 'Pantalla completa',
    sound: 'Sonido (traqueteo, chasquidos, fanfarria con el Bingo)',
    lite: 'Modo ligero (tostador en 2D, para equipos lentos)',
    liteAuto: 'Activado automáticamente: el equipo no podía con el 3D.',
  },

  confirm: {
    cancel: 'Cancelar',
    fallbackTitle: 'Confirmar',
    newGame: {
      title: '¿Empezar una nueva ronda?',
      body: (game) => `Se borran los números de la ronda ${game}.`,
      confirm: 'Nueva ronda',
    },
    undo: {
      title: (label) => `¿Deshacer el ${label}?`,
      body: 'Vuelve al tostador y puede salir otra vez.',
      confirm: 'Deshacer',
    },
    reset: {
      title: '¿Volver a empezar?',
      body: 'Borra la ronda actual y la cuenta de rondas de la noche.',
      confirm: 'Volver a empezar',
    },
  },

  celebration: {
    title: '¡BINGO!',
    winner: '¡tenemos ganador!',
    game: (n) => `Ronda ${n}`,
    keepPlaying: 'Seguir con esta ronda',
    newGame: 'Nueva ronda',
  },

  board: {
    dialog: 'Tablero de números',
    title: 'Tablero',
    count: (drawn, max) => `${drawn} de ${max}`,
    or: 'o',
    toClose: 'para cerrar',
    cell: (label, drawn, onCard) =>
      `${label}${drawn ? ', salió' : ''}${onCard === null ? '' : onCard ? ', en el cartón: confirmado' : ', en el cartón: todavía no salió'}`,
  },

  check: {
    dialog: 'Comprobar Bingo',
    title: '¿Bingo?',
    drawnCount: (n) => `${n} ${plural(n, 'número salió', 'números salieron')}`,
    subtitle: 'comprobar el cartón',
    inputLabel: 'Número del cartón',
    inputPlaceholder: 'n.º',
    mark: 'Marcar',
    outOfRange: (max) => `Escribe un número del 1 al ${max}.`,
    cardList: 'Números del cartón',
    empty: 'Lee en voz alta los números del cartón y escríbelos aquí (opcional).',
    allDrawn: (count) => (count === 1 ? 'El número ya salió.' : `Ya salieron los ${count} números.`),
    missing: (missing) => `${plural(missing.length, 'Todavía no salió el', 'Todavía no salieron los')} ${missing.join(', ')}.`,
    deleteLast: 'borra el último',
    clear: 'limpiar',
    confirm: '¡Es Bingo!',
    reject: 'No es · seguir',
  },

  prizes: {
    dialog: 'Premios',
    nav: 'Premios',
    eyebrow: (game, stage) =>
      stage === 'line' ? `Premio de línea · Ronda ${game}` : stage === 'bingo' ? `Premio de bingo · Ronda ${game}` : `Premio · Ronda ${game}`,
    short: (game, stage) =>
      stage === 'line' ? `Ronda ${game} · Línea` : stage === 'bingo' ? `Ronda ${game} · Bingo` : `Ronda ${game}`,
    close: 'Cerrar',
  },

  shortcuts: {
    dialog: 'Atajos de teclado',
    title: 'Atajos',
    close: 'Cerrar',
    space: 'Espacio',
    draw: 'Sacar número (otra vez: saltar)',
    bingo: '¿Bingo? Abre la comprobación del cartón',
    board: 'Ver el tablero de números',
    prizes: 'Mostrar los premios',
    undo: 'Deshacer el último número',
    sound: 'Activar / desactivar el sonido',
    fullscreen: 'Pantalla completa',
    help: 'Mostrar / ocultar los atajos (o H)',
    escape: 'Cerrar panel / cancelar',
  },

  offline: {
    ready: 'Listo para funcionar sin internet',
    preparing: 'Preparando el modo sin internet… mantén la página abierta',
    unsupported: 'Este navegador no guarda el juego para usarlo sin internet',
    update: 'Hay una versión nueva.',
    updateNow: 'Actualizar ahora',
  },
}
