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
    setup: 'Personalizar',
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
    title: 'Personalizar',
    /** Under the buttons on the start card, until Personalizar has been opened once. */
    hint: 'Isto é um exemplo. Muda o título, o tema e os prémios em Personalizar.',
    autosave: 'Fica guardado neste navegador à medida que mudas.',
    done: 'Feito',
    back: 'Voltar',
    language: 'Língua do jogo',
    beta: 'beta',
    optional: 'opcional',
    gameOn: 'Há um jogo a meio. O título, o tema e os prémios mudam já; mudar os cartões começa um jogo novo.',
    summaries: {
      event: (parts: string[]) => parts.join(' · ') || 'Sem título',
      file: 'Levar esta preparação para outro computador',
    },
    incomplete: (n: number) => (n === 1 ? 'Falta o nome a 1 prémio' : `Falta o nome a ${n} prémios`),
    test: 'Testar som e imagem',
    testHint: 'Toca um som e mostra o palco inteiro, para confirmar o projetor e as colunas.',
    testBack: 'Carrega numa tecla ou toca no ecrã para voltar.',
    viewStage: 'Ver o palco',
    backToPanel: 'Voltar a personalizar',
    help: {
      open: 'Ajuda',
      title: 'Dúvidas ou ideias?',
      text: 'Escreve para este endereço:',
      copy: 'Copiar',
      copied: 'Copiado.',
      guide: 'Como usar o jogo',
    },
    reset: 'Repor o exemplo',
    resetDone: 'O exemplo foi reposto.',
    undo: 'Desfazer',
    event: {
      title: 'O evento',
      place: 'Quem faz a festa?',
      placeHint: 'Por exemplo, Paróquia de São José. Aparece em pequeno por cima do título.',
      name: 'Que título aparece em grande?',
      nameHint: 'Por exemplo, Bingo de Natal.',
      subtitle: 'E uma frase pequena?',
      subtitleHint: 'Aparece ao lado do título, escrita à mão. Vazia, não aparece.',
      credit: 'Mostrar quem criou o jogo',
    },
    theme: {
      title: 'O tema',
      legend: 'O que aparece no palco',
      intro: 'Muda o cenário e os sons. O título e os prémios de exemplo também mudam, enquanto não escreveres os teus.',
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
      name: (kind: string, max: number) =>
        kind === '75' ? '75 bolas (B, I, N, G, O)' : kind === 'custom' ? `De 1 a ${max}` : '90 bolas',
      newGame: {
        title: 'Começar um jogo novo?',
        body: 'Com outros cartões, os números que já saíram deixam de contar.',
        confirm: 'Mudar e começar de novo',
      },
    },
    prizes: {
      title: 'Os prémios',
      intro: 'Um prémio por jogo, por esta ordem. Arrasta para mudar a ordem. Sem prémios, o botão dos prémios não aparece.',
      count: (n: number) => (n === 0 ? 'Sem prémios' : `${n} ${plural(n, 'prémio', 'prémios')}`),
      empty: 'Ainda não há prémios.',
      add: 'Adicionar prémio',
      name: 'Nome do prémio',
      nameError: 'Escreve o nome do prémio.',
      noName: 'Sem nome',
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
      changePhoto: 'Trocar a foto',
      removePhoto: 'Tirar a foto',
      photoAlt: 'O que se vê na foto',
      photoAltHint: 'Para quem usa um leitor de ecrã.',
      photoError: 'Não deu para abrir esta imagem. Experimenta outra.',
      moveUp: 'Subir',
      moveDown: 'Descer',
      remove: 'Apagar este prémio',
      removed: (name: string) => `«${name}» apagado.`,
    },
    file: {
      title: 'Ficheiro',
      intro: 'Guarda tudo num ficheiro, com as fotos, para o abrires noutro computador ou o partilhares com outra comunidade.',
      export: 'Guardar num ficheiro',
      import: 'Abrir um ficheiro',
      importHint: 'Abrir um ficheiro substitui o que está aqui. Podes desfazer logo a seguir.',
      opened: 'Ficheiro aberto.',
      notASetup: 'Este ficheiro não é uma preparação do Bingo da Comunidade.',
      newer: 'Este ficheiro foi feito numa versão mais recente do jogo. Atualiza a página e tenta outra vez.',
    },
    storageFull: 'Não há espaço neste navegador para guardar tudo. Usa menos fotos ou fotos mais pequenas.',
  },
}

export type Messages = typeof ptPT
