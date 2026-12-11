import type { Messages } from './pt-PT'
import { plural } from './plural'

/**
 * Português do Brasil. Bingo words as played in Brazil: each game is a
 * "rodada", the card is a "cartela", a line is a "quina" and a full card is a
 * "cartela cheia".
 */
export const ptBR: Messages = {
  lang: 'pt-BR',

  start: {
    eyebrow: 'Bingo da Comunidade',
    eyebrowWithPlace: (place) => `Bingo · ${place}`,
    shortcutsHint: 'Os atalhos só funcionam durante o jogo. Aperte',
    shortcutsHintAfter: 'para vê-los de novo.',
    play: 'Começar o jogo',
    seePrizes: 'Ver prêmios',
    fullscreen: 'Tela cheia',
    setup: 'Personalizar',
    version: (v) => `v${v}`,
    credit: (who) => `Criado por ${who}`,
  },

  header: {
    game: (n) => `Rodada ${n}`,
    progress: (drawn, max) => `${drawn} / ${max}`,
    draw: 'Sortear',
    drawLong: 'Sortear número',
    skip: 'Pular',
    bingo: 'Bingo?',
    pause: 'Pausa',
    prizes: '★ Prêmios',
    sound: '♪ Som',
    shortcuts: '? Atalhos',
    controls: 'Controles do jogo',
  },

  announce: {
    drawn: (n, letter) => (letter ? `Saiu ${letter} ${n}` : `Saiu o número ${n}`),
  },

  polaroid: {
    waiting: 'esperando o primeiro número…',
    order: (n) => `o ${n}º a sair`,
    allOut: (max) => `saíram todos os ${max}!`,
  },

  reel: {
    label: 'Números anteriores',
  },

  pause: {
    title: 'Intervalo',
    subtitle: 'já voltamos…',
    resume: (game) => `Voltar para a rodada ${game}`,
    prizes: 'Prêmios',
    undoLast: 'Desfazer o último',
    newGame: 'Nova rodada',
    reset: 'Recomeçar tudo',
    fullscreen: 'Tela cheia',
    liteAuto: 'Ligado automaticamente: o computador não estava aguentando o 3D.',
  },

  confirm: {
    cancel: 'Cancelar',
    fallbackTitle: 'Confirmar',
    newGame: {
      title: 'Começar uma nova rodada?',
      body: (game) => `Os números da rodada ${game} serão apagados.`,
      confirm: 'Nova rodada',
    },
    undo: {
      title: (label) => `Desfazer o ${label}?`,
      confirm: 'Desfazer',
    },
    reset: {
      title: 'Recomeçar tudo?',
      body: 'Apaga a rodada atual e a contagem de rodadas da noite.',
      confirm: 'Recomeçar tudo',
    },
  },

  celebration: {
    title: 'BINGO!',
    winner: 'temos um ganhador!',
    game: (n) => `Rodada ${n}`,
    keepPlaying: 'Continuar esta rodada',
    newGame: 'Nova rodada',
  },

  board: {
    dialog: 'Painel de números',
    title: 'Painel',
    count: (drawn, max) => `${drawn} de ${max}`,
    or: 'ou',
    toClose: 'para fechar',
    cell: (label, drawn, onCard) =>
      `${label}${drawn ? ', saiu' : ''}${onCard === null ? '' : onCard ? ', na cartela: confirmado' : ', na cartela: ainda não saiu'}`,
  },

  check: {
    dialog: 'Conferir Bingo',
    title: 'Bingo?',
    drawnCount: (n) => `${n} ${plural(n, 'número saiu', 'números saíram')}`,
    subtitle: 'conferir a cartela',
    inputLabel: 'Número da cartela',
    inputPlaceholder: 'nº',
    mark: 'Marcar',
    outOfRange: (max) => `Digite um número de 1 a ${max}.`,
    cardList: 'Números da cartela',
    empty: 'Leia os números da cartela em voz alta e digite aqui (opcional).',
    allDrawn: (count) => (count === 1 ? 'O número já saiu.' : `Todos os ${count} números já saíram.`),
    missing: (missing) => `${plural(missing.length, 'Ainda não saiu o', 'Ainda não saíram os')} ${missing.join(', ')}.`,
    deleteLast: 'apaga o último',
    clear: 'limpar',
    confirm: 'É Bingo!',
    reject: 'Não é · continuar',
  },

  prizes: {
    dialog: 'Prêmios',
    nav: 'Prêmios',
    eyebrow: (game, stage) =>
      stage === 'line'
        ? `Prêmio da quina · Rodada ${game}`
        : stage === 'bingo'
          ? `Prêmio da cartela cheia · Rodada ${game}`
          : `Prêmio · Rodada ${game}`,
    short: (game, stage) =>
      stage === 'line' ? `Rodada ${game} · Quina` : stage === 'bingo' ? `Rodada ${game} · Cartela cheia` : `Rodada ${game}`,
    close: 'Fechar',
  },

  shortcuts: {
    dialog: 'Atalhos de teclado',
    title: 'Atalhos',
    close: 'Fechar',
    space: 'Espaço',
    draw: 'Sortear número (de novo: pular)',
    bingo: 'Bingo? Abre a conferência da cartela',
    board: 'Ver o painel de números',
    prizes: 'Mostrar os prêmios',
    undo: 'Desfazer o último número',
    sound: 'Ligar / desligar o som',
    fullscreen: 'Tela cheia',
    help: 'Mostrar / esconder os atalhos (ou H)',
    escape: 'Fechar painel / cancelar',
  },

  offline: {
    ready: 'Pronto para funcionar sem internet',
    preparing: 'Preparando o modo sem internet… mantenha a página aberta',
    unsupported: 'Este navegador não salva o jogo para usar sem internet',
    update: 'Tem uma versão nova.',
    updateNow: 'Atualizar agora',
  },

  setup: {
    title: 'Personalizar',
    hint: 'Isto é um exemplo. Mude o título, o tema e os prêmios em Personalizar.',
    autosave: 'Fica salvo neste navegador conforme você muda.',
    done: 'Pronto',
    back: 'Voltar',
    language: 'Idioma do jogo',
    beta: 'beta',
    optional: 'opcional',
    gameOn: 'Tem uma rodada em andamento. O título, o tema e os prêmios mudam na hora; mudar as cartelas começa um jogo novo.',
    summaries: {
      event: (parts) => parts.join(' · ') || 'Sem título',
      file: 'Levar esta preparação para outro computador',
    },
    incomplete: (n) => (n === 1 ? 'Falta o nome de 1 prêmio' : `Falta o nome de ${n} prêmios`),
    test: 'Testar som e imagem',
    testHint: 'Toca um som e mostra a tela inteira, para conferir o projetor e as caixas de som.',
    testBack: 'Aperte uma tecla ou toque na tela para voltar.',
    viewStage: 'Ver a tela',
    backToPanel: 'Voltar a personalizar',
    help: {
      open: 'Ajuda',
      title: 'Dúvidas ou ideias?',
      text: 'Escreva para este endereço:',
      copy: 'Copiar',
      copied: 'Copiado.',
      guide: 'Como usar o jogo',
    },
    reset: 'Restaurar o exemplo',
    resetDone: 'O exemplo foi restaurado.',
    undo: 'Desfazer',
    event: {
      title: 'O evento',
      place: 'Quem organiza a festa?',
      placeHint: 'Por exemplo, Paróquia São José. Aparece pequeno acima do título.',
      name: 'Qual é o título grande?',
      nameHint: 'Por exemplo, Bingo de Natal.',
      subtitle: 'E uma frase curta?',
      subtitleHint: 'Aparece ao lado do título, escrita à mão. Vazia, não aparece.',
      credit: 'Mostrar quem criou o jogo',
    },
    theme: {
      title: 'O tema',
      legend: 'O que aparece na tela',
      intro: 'Muda o cenário e os sons. O título e os prêmios de exemplo também mudam, enquanto você não escrever os seus.',
    },
    format: {
      title: 'As cartelas',
      legend: 'Com que cartelas vocês vão jogar?',
      n90: '90 bolas',
      n90Hint: 'Comum em Portugal, na Espanha e no Reino Unido.',
      n75: '75 bolas',
      n75Hint: 'Comum no Brasil e nos EUA. Cada número sai com a letra da sua coluna: B, I, N, G, O.',
      custom: 'Outro',
      customHint: 'Para cartelas feitas em casa: os números vão de 1 até o último que você escolher.',
      customMax: 'Último número',
      customError: (min, max) => `Escolha um número de ${min} a ${max}.`,
      name: (kind, max) => (kind === '75' ? '75 bolas (B, I, N, G, O)' : kind === 'custom' ? `De 1 a ${max}` : '90 bolas'),
      newGame: {
        title: 'Começar um jogo novo?',
        body: 'Com outras cartelas, os números que já saíram deixam de valer.',
        confirm: 'Mudar e recomeçar',
      },
    },
    prizes: {
      title: 'Os prêmios',
      intro: 'Um prêmio por rodada, nesta ordem. Arraste para mudar a ordem. Sem prêmios, o botão de prêmios não aparece.',
      count: (n) => (n === 0 ? 'Sem prêmios' : `${n} ${plural(n, 'prêmio', 'prêmios')}`),
      empty: 'Ainda não tem prêmios.',
      add: 'Adicionar prêmio',
      name: 'Nome do prêmio',
      nameError: 'Digite o nome do prêmio.',
      noName: 'Sem nome',
      detail: 'Frase curta',
      items: 'O que vem',
      itemsHint: 'Um por linha.',
      for: 'É o prêmio',
      forGame: 'da rodada',
      forLine: 'da quina',
      forBingo: 'da cartela cheia',
      forHint: 'O prêmio da quina e o da cartela cheia logo depois ficam na mesma rodada.',
      photo: 'Foto',
      addPhoto: 'Escolher foto',
      changePhoto: 'Trocar a foto',
      removePhoto: 'Tirar a foto',
      photoAlt: 'O que aparece na foto',
      photoAltHint: 'Para quem usa leitor de tela.',
      photoError: 'Não deu para abrir essa imagem. Tente outra.',
      moveUp: 'Subir',
      moveDown: 'Descer',
      remove: 'Apagar este prêmio',
      removed: (name) => `“${name}” apagado.`,
    },
    file: {
      title: 'Arquivo',
      intro: 'Salva tudo em um arquivo, com as fotos, para abrir em outro computador ou compartilhar com outra comunidade.',
      export: 'Salvar em um arquivo',
      import: 'Abrir um arquivo',
      importHint: 'Abrir um arquivo substitui o que está aqui. Dá para desfazer logo depois.',
      opened: 'Arquivo aberto.',
      notASetup: 'Este arquivo não é uma preparação do Bingo da Comunidade.',
      newer: 'Este arquivo foi feito em uma versão mais nova do jogo. Atualize a página e tente de novo.',
    },
    storageFull: 'Não tem espaço neste navegador para salvar tudo. Use menos fotos ou fotos menores.',
  },
}
