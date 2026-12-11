/**
 * Every word the game shows, in Portuguese (Portugal). This is the reference
 * language: the others copy this file's shape, and TypeScript fails the build
 * if one misses a line. Word choices per language are in docs/translations.md.
 *
 * Words that depend on the theme (what the stage is: a roaster, a cage…) live with
 * each theme, in src/themes/<theme>/text.ts.
 */
import { plural } from './plural'

export const ptPT = {
  lang: 'pt-PT',

  start: {
    eyebrow: 'Bingo da Comunidade',
    eyebrowWithPlace: (place: string) => `Bingo · ${place}`,
    shortcutsHint: 'Os atalhos só funcionam durante o jogo. Carrega em',
    shortcutsHintAfter: 'para os voltares a ver.',
    play: 'Começar jogo',
    seePrizes: 'Ver prémios',
    fullscreen: 'Ecrã inteiro',
    setup: 'Preparar',
    version: (v: string) => `v${v}`,
    credit: (who: string) => `Criado por ${who}`,
  },

  header: {
    game: (n: number) => `Jogo ${n}`,
    progress: (drawn: number, max: number) => `${drawn} / ${max}`,
    draw: 'Tirar',
    drawLong: 'Tirar número',
    skip: 'Saltar',
    bingo: 'Bingo?',
    pause: 'Pausa',
    prizes: '★ Prémios',
    sound: '♪ Som',
    shortcuts: '? Atalhos',
    controls: 'Controlos do jogo',
  },

  announce: {
    drawn: (n: number, letter: string | null) => (letter ? `Saiu o ${letter} ${n}` : `Saiu o número ${n}`),
  },

  polaroid: {
    waiting: 'à espera do primeiro número…',
    order: (n: number) => `o ${n}.º a sair`,
    allOut: (max: number) => `saíram todos os ${max}!`,
  },

  reel: {
    label: 'Números anteriores',
  },

  pause: {
    title: 'Intervalo',
    subtitle: 'já voltamos…',
    resume: (game: number) => `Retomar jogo ${game}`,
    prizes: 'Prémios',
    undoLast: 'Anular último',
    newGame: 'Novo jogo',
    reset: 'Voltar ao início',
    fullscreen: 'Ecrã inteiro',
    liteAuto: 'Ligado automaticamente: o computador não estava a aguentar o 3D.',
  },

  confirm: {
    cancel: 'Cancelar',
    fallbackTitle: 'Confirmar',
    newGame: {
      title: 'Começar novo jogo?',
      body: (game: number) => `Os números do jogo ${game} são apagados.`,
      confirm: 'Novo jogo',
    },
    undo: {
      title: (label: string) => `Anular o ${label}?`,
      confirm: 'Anular',
    },
    reset: {
      title: 'Voltar ao início?',
      body: 'Apaga o jogo atual e a contagem de jogos da noite.',
      confirm: 'Voltar ao início',
    },
  },

  celebration: {
    title: 'BINGO!',
    winner: 'temos vencedor!',
    game: (n: number) => `Jogo ${n}`,
    keepPlaying: 'Continuar este jogo',
    newGame: 'Novo jogo',
  },

  board: {
    dialog: 'Painel de números',
    title: 'Painel',
    count: (drawn: number, max: number) => `${drawn} de ${max}`,
    or: 'ou',
    toClose: 'para fechar',
    cell: (label: string, drawn: boolean, onCard: boolean | null) =>
      `${label}${drawn ? ', saiu' : ''}${onCard === null ? '' : onCard ? ', no cartão: confirmado' : ', no cartão: ainda não saiu'}`,
  },

  check: {
    dialog: 'Verificar Bingo',
    title: 'Bingo?',
    drawnCount: (n: number) => `${n} ${plural(n, 'número saiu', 'números saíram')}`,
    subtitle: 'verificar o cartão',
    inputLabel: 'Número do cartão',
    inputPlaceholder: 'nº',
    mark: 'Marcar',
    outOfRange: (max: number) => `Escreve um número de 1 a ${max}.`,
    cardList: 'Números do cartão',
    empty: 'Lê os números do cartão em voz alta e escreve-os aqui (opcional).',
    allDrawn: (count: number) => (count === 1 ? 'O número já saiu.' : `Todos os ${count} números já saíram.`),
    missing: (missing: string[]) =>
      `${plural(missing.length, 'Ainda não saiu o', 'Ainda não saíram os')} ${missing.join(', ')}.`,
    deleteLast: 'apaga o último',
    clear: 'limpar',
    confirm: 'É Bingo!',
    reject: 'Não é · continuar',
  },

  prizes: {
    dialog: 'Prémios',
    nav: 'Prémios',
    eyebrow: (game: number, stage?: 'line' | 'bingo') =>
      stage === 'line' ? `Prémio da linha · Jogo ${game}` : stage === 'bingo' ? `Prémio do bingo · Jogo ${game}` : `Prémio · Jogo ${game}`,
    /** Short name of a prize for the arrows: "Jogo 2" or "Jogo 2 · Linha". */
    short: (game: number, stage?: 'line' | 'bingo') =>
      stage === 'line' ? `Jogo ${game} · Linha` : stage === 'bingo' ? `Jogo ${game} · Bingo` : `Jogo ${game}`,
    close: 'Fechar',
  },

  shortcuts: {
    dialog: 'Atalhos de teclado',
    title: 'Atalhos',
    close: 'Fechar',
    space: 'Espaço',
    draw: 'Tirar número (outra vez: saltar)',
    bingo: 'Bingo? Abre a verificação do cartão',
    board: 'Ver o painel de números',
    prizes: 'Mostrar os prémios',
    undo: 'Anular o último número',
    sound: 'Som ligado / desligado',
    fullscreen: 'Ecrã inteiro',
    help: 'Mostrar / esconder atalhos (ou H)',
    escape: 'Fechar painel / cancelar',
  },

  offline: {
    ready: 'Pronto para funcionar sem internet',
    preparing: 'A preparar o modo sem internet… mantém a página aberta',
    unsupported: 'Este navegador não guarda o jogo para usar sem internet',
    update: 'Há uma versão nova.',
    updateNow: 'Atualizar agora',
  },

  setup: {
    title: 'Preparar o bingo',
    welcome: 'Quatro passos e fica pronto. Fica tudo guardado neste navegador.',
    editIntro: 'Muda o que quiseres e carrega em Guardar.',
    playNow: 'Jogar já',
    playNowHint: 'Salta e joga com as opções de base.',
    help: 'Ajuda e sugestões',
    language: 'Língua do jogo',
    beta: 'beta',
    steps: 'Passos',
    stepOf: (n: number, total: number) => `Passo ${n} de ${total}`,
    back: 'Anterior',
    next: 'Seguinte',
    save: 'Guardar',
    cancel: 'Cancelar',
    optional: 'opcional',
    event: {
      title: 'O evento',
      place: 'Paróquia ou grupo',
      placeHint: 'Aparece em pequeno por cima do título.',
      name: 'Título',
      nameHint: 'O nome em grande no ecrã. Por exemplo: Bingo de Natal.',
      subtitle: 'Frase pequena',
      subtitleHint: 'Aparece ao lado do título, escrita à mão.',
      advanced: 'Avançado',
      credit: 'Mostrar no ecrã inicial quem criou o jogo',
    },
    theme: {
      title: 'O tema',
      legend: 'O que aparece no palco',
      intro: 'Muda o cenário, os sons, e o título e os prémios de exemplo enquanto não escreveres os teus. Podes trocar mais tarde, em Preparar.',
    },
    format: {
      title: 'Os cartões',
      legend: 'Com que cartões vão jogar?',
      n90: '90 bolas',
      n90Hint: 'Comum em Portugal, Espanha e Reino Unido.',
      n75: '75 bolas',
      n75Hint: 'Comum no Brasil e nos EUA. Cada número sai com a letra da sua coluna: B, I, N, G, O.',
      custom: 'Outro',
      customHint: 'Para cartões feitos em casa: os números vão de 1 até ao último que escolheres.',
      customMax: 'Último número',
      customError: (min: number, max: number) => `Escolhe um número de ${min} a ${max}.`,
    },
    prizes: {
      title: 'Prémios',
      intro: 'Um prémio por jogo, pela ordem dos jogos. Sem prémios, o botão dos prémios não aparece.',
      empty: 'Ainda não há prémios.',
      add: 'Adicionar prémio',
      name: 'Nome do prémio',
      nameError: 'Escreve o nome do prémio.',
      detail: 'Frase pequena',
      items: 'O que leva',
      itemsHint: 'Um por linha.',
      for: 'É o prémio',
      forGame: 'do jogo',
      forLine: 'da linha',
      forBingo: 'do bingo',
      forHint: 'O prémio da linha e o prémio do bingo a seguir ficam no mesmo jogo.',
      photo: 'Foto',
      addPhoto: 'Escolher foto',
      changePhoto: 'Trocar foto',
      removePhoto: 'Tirar a foto',
      photoAlt: 'O que se vê na foto',
      photoAltHint: 'Para quem usa um leitor de ecrã.',
      photoError: 'Não deu para abrir esta imagem. Experimenta outra.',
      moveUp: 'Subir',
      moveDown: 'Descer',
      remove: 'Apagar',
      actions: (label: string) => `Ordem de: ${label}`,
    },
    done: {
      title: 'Está pronto',
      intro: 'Podes mudar tudo mais tarde em «Preparar», no ecrã inicial.',
      try: 'Experimentar',
      summaryTitle: 'Título',
      summaryTheme: 'Tema',
      summaryFormat: 'Cartões',
      summaryPrizes: 'Prémios',
      summaryLanguage: 'Língua',
      formatName: (kind: string, max: number) =>
        kind === '75' ? '75 bolas (B, I, N, G, O)' : kind === 'custom' ? `De 1 a ${max}` : '90 bolas',
      prizeCount: (n: number) => (n === 0 ? 'Sem prémios' : `${n} ${plural(n, 'prémio', 'prémios')}`),
    },
    file: {
      title: 'Ficheiro',
      export: 'Guardar num ficheiro',
      exportHint: 'Para jogar noutro computador ou partilhar com outra comunidade. As fotos vão dentro.',
      import: 'Abrir um ficheiro',
      importHint: 'Já preparaste noutro computador? Abre aqui o ficheiro.',
      opened: 'Ficheiro aberto. Revê e guarda.',
      notASetup: 'Este ficheiro não é uma preparação do Bingo da Comunidade.',
      newer: 'Este ficheiro foi feito numa versão mais recente do jogo. Atualiza a página e tenta outra vez.',
    },
    reset: {
      button: 'Repor tudo',
      title: 'Repor tudo?',
      body: 'Apaga a preparação e os prémios guardados neste navegador e volta às opções de base.',
      confirm: 'Repor tudo',
    },
    storageFull: 'Não há espaço neste navegador para guardar tudo. Usa menos fotos ou fotos mais pequenas.',
  },
}

export type Messages = typeof ptPT
