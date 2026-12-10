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
    sound: 'Som (chacoalhar, estalar, fanfarra no Bingo)',
    lite: 'Modo leve (assador em 2D, para computadores lentos)',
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
      body: 'Ele volta para o assador e pode sair de novo.',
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
}
