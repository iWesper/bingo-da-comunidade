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
    setup: 'Personalizar',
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

  setup: {
    title: 'Personalizar',
    hint: 'Esto es un ejemplo. Cambia el título, el tema y los premios en Personalizar.',
    autosave: 'Se guarda en este navegador a medida que cambias.',
    done: 'Listo',
    back: 'Volver',
    language: 'Idioma del juego',
    beta: 'beta',
    optional: 'opcional',
    gameOn: 'Hay una ronda a medias. El título, el tema y los premios cambian enseguida; cambiar los cartones empieza un juego nuevo.',
    summaries: {
      event: (parts) => parts.join(' · ') || 'Sin título',
      file: 'Llevar esta preparación a otro equipo',
    },
    incomplete: (n) => (n === 1 ? 'Falta el nombre de 1 premio' : `Falta el nombre de ${n} premios`),
    test: 'Probar sonido e imagen',
    testHint: 'Suena un sonido y se ve toda la pantalla, para comprobar el proyector y los altavoces.',
    testBack: 'Pulsa una tecla o toca la pantalla para volver.',
    viewStage: 'Ver la pantalla',
    backToPanel: 'Volver a personalizar',
    help: {
      open: 'Ayuda',
      title: '¿Dudas o ideas?',
      text: 'Escribe a esta dirección:',
      copy: 'Copiar',
      copied: 'Copiado.',
      guide: 'Cómo usar el juego',
    },
    reset: 'Volver al ejemplo',
    resetDone: 'Se recuperó el ejemplo.',
    undo: 'Deshacer',
    event: {
      title: 'El evento',
      place: '¿Quién organiza la fiesta?',
      placeHint: 'Por ejemplo, Parroquia de San José. Aparece en pequeño encima del título.',
      name: '¿Qué título se ve en grande?',
      nameHint: 'Por ejemplo, Bingo de Navidad.',
      subtitle: '¿Y una frase corta?',
      subtitleHint: 'Aparece junto al título, escrita a mano. Vacía, no aparece.',
      credit: 'Mostrar quién creó el juego',
    },
    theme: {
      title: 'El tema',
      legend: 'Lo que se ve en pantalla',
      intro: 'Cambia el escenario y los sonidos. El título y los premios de ejemplo también cambian, mientras no escribas los tuyos.',
    },
    format: {
      title: 'Los cartones',
      legend: '¿Con qué cartones van a jugar?',
      n90: '90 bolas',
      n90Hint: 'Común en Portugal, España y el Reino Unido.',
      n75: '75 bolas',
      n75Hint: 'Común en Brasil y Estados Unidos. Cada número sale con la letra de su columna: B, I, N, G, O.',
      custom: 'Otro',
      customHint: 'Para cartones hechos en casa: los números van del 1 al último que elijas.',
      customMax: 'Último número',
      customError: (min, max) => `Elige un número del ${min} al ${max}.`,
      name: (kind, max) => (kind === '75' ? '75 bolas (B, I, N, G, O)' : kind === 'custom' ? `Del 1 al ${max}` : '90 bolas'),
      newGame: {
        title: '¿Empezar un juego nuevo?',
        body: 'Con otros cartones, los números que ya salieron dejan de contar.',
        confirm: 'Cambiar y empezar de nuevo',
      },
    },
    prizes: {
      title: 'Los premios',
      intro: 'Un premio por ronda, en este orden. Arrastra para cambiar el orden. Sin premios, el botón de premios no aparece.',
      count: (n) => (n === 0 ? 'Sin premios' : `${n} ${plural(n, 'premio', 'premios')}`),
      empty: 'Todavía no hay premios.',
      add: 'Añadir premio',
      name: 'Nombre del premio',
      nameError: 'Escribe el nombre del premio.',
      noName: 'Sin nombre',
      detail: 'Frase corta',
      items: 'Qué incluye',
      itemsHint: 'Uno por línea.',
      for: 'Es el premio',
      forGame: 'de la ronda',
      forLine: 'de línea',
      forBingo: 'de bingo',
      forHint: 'El premio de línea y el de bingo que le sigue son de la misma ronda.',
      photo: 'Foto',
      addPhoto: 'Elegir foto',
      changePhoto: 'Cambiar la foto',
      removePhoto: 'Quitar la foto',
      photoAlt: 'Qué se ve en la foto',
      photoAltHint: 'Para quien usa un lector de pantalla.',
      photoError: 'No se pudo abrir esta imagen. Prueba con otra.',
      moveUp: 'Subir',
      moveDown: 'Bajar',
      remove: 'Borrar este premio',
      removed: (name) => `«${name}» borrado.`,
    },
    file: {
      title: 'Archivo',
      intro: 'Guarda todo en un archivo, con las fotos, para abrirlo en otro equipo o compartirlo con otra comunidad.',
      export: 'Guardar en un archivo',
      import: 'Abrir un archivo',
      importHint: 'Abrir un archivo reemplaza lo que hay aquí. Puedes deshacerlo justo después.',
      opened: 'Archivo abierto.',
      notASetup: 'Este archivo no es una preparación del Bingo de la Comunidad.',
      newer: 'Este archivo se hizo con una versión más nueva del juego. Recarga la página y vuelve a intentarlo.',
    },
    storageFull: 'No hay espacio en este navegador para guardarlo todo. Usa menos fotos o fotos más pequeñas.',
  },
}
