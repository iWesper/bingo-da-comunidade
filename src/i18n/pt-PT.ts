/**
 * Every word the game shows, in Portuguese (Portugal). This is the reference
 * language: the others copy this file's shape, and TypeScript fails the build
 * if one misses a line. Word choices per language are in docs/translations.md.
 *
 * Lines marked "theme" talk about the Castanhas roaster and will move into the
 * theme when themes become swappable.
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
    /** theme */
    sound: 'Som (chocalhar, estalar, fanfarra no Bingo)',
    /** theme */
    lite: 'Modo leve (assador em 2D, para computadores lentos)',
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
      /** theme */
      body: 'Volta para o assador e pode sair outra vez.',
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
}

export type Messages = typeof ptPT
