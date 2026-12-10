import type { Messages } from './pt-PT'
import { plural } from './plural'

/** 1st, 2nd, 3rd, 4th… 11th, 12th, 13th, 21st. */
export function ordinal(n: number): string {
  const tens = n % 100
  if (tens >= 11 && tens <= 13) return `${n}th`
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`
}

/** English. A full card is a "full house", as in 90-ball bingo in the UK. */
export const en: Messages = {
  lang: 'en',

  start: {
    eyebrow: 'Community Bingo',
    eyebrowWithPlace: (place) => `Bingo · ${place}`,
    shortcutsHint: 'Shortcuts only work during the game. Press',
    shortcutsHintAfter: 'to see them again.',
    play: 'Start game',
    seePrizes: 'See prizes',
    fullscreen: 'Full screen',
    version: (v) => `v${v}`,
    credit: (who) => `Made by ${who}`,
  },

  header: {
    game: (n) => `Game ${n}`,
    progress: (drawn, max) => `${drawn} / ${max}`,
    draw: 'Draw',
    drawLong: 'Draw number',
    skip: 'Skip',
    bingo: 'Bingo?',
    pause: 'Pause',
    prizes: '★ Prizes',
    sound: '♪ Sound',
    shortcuts: '? Shortcuts',
    controls: 'Game controls',
  },

  announce: {
    drawn: (n, letter) => (letter ? `Drawn: ${letter} ${n}` : `Drawn: number ${n}`),
  },

  polaroid: {
    waiting: 'waiting for the first number…',
    order: (n) => `${ordinal(n)} out`,
    allOut: (max) => `all ${max} are out!`,
  },

  reel: {
    label: 'Previous numbers',
  },

  pause: {
    title: 'Break',
    subtitle: 'back in a moment…',
    resume: (game) => `Resume game ${game}`,
    prizes: 'Prizes',
    undoLast: 'Undo last',
    newGame: 'New game',
    reset: 'Start over',
    fullscreen: 'Full screen',
    sound: 'Sound (rattling, crackling, a fanfare on Bingo)',
    lite: 'Lite mode (2D roaster, for slow computers)',
    liteAuto: 'Turned on automatically: this computer couldn’t keep up with the 3D.',
  },

  confirm: {
    cancel: 'Cancel',
    fallbackTitle: 'Confirm',
    newGame: {
      title: 'Start a new game?',
      body: (game) => `The numbers from game ${game} will be cleared.`,
      confirm: 'New game',
    },
    undo: {
      title: (label) => `Undo ${label}?`,
      body: 'It goes back into the roaster and can come out again.',
      confirm: 'Undo',
    },
    reset: {
      title: 'Start over?',
      body: 'Clears the current game and the count of tonight’s games.',
      confirm: 'Start over',
    },
  },

  celebration: {
    title: 'BINGO!',
    winner: 'we have a winner!',
    game: (n) => `Game ${n}`,
    keepPlaying: 'Keep playing this game',
    newGame: 'New game',
  },

  board: {
    dialog: 'Number board',
    title: 'Board',
    count: (drawn, max) => `${drawn} of ${max}`,
    or: 'or',
    toClose: 'to close',
    cell: (label, drawn, onCard) =>
      `${label}${drawn ? ', drawn' : ''}${onCard === null ? '' : onCard ? ', on the card: confirmed' : ', on the card: not drawn yet'}`,
  },

  check: {
    dialog: 'Check a Bingo',
    title: 'Bingo?',
    drawnCount: (n) => `${n} ${plural(n, 'number drawn', 'numbers drawn')}`,
    subtitle: 'check the card',
    inputLabel: 'Card number',
    inputPlaceholder: 'no.',
    mark: 'Mark',
    outOfRange: (max) => `Type a number from 1 to ${max}.`,
    cardList: 'Numbers on the card',
    empty: 'Read the numbers on the card out loud and type them here (optional).',
    allDrawn: (count) => (count === 1 ? 'That number has been drawn.' : `All ${count} numbers have been drawn.`),
    missing: (missing) => `Not drawn yet: ${missing.join(', ')}.`,
    deleteLast: 'deletes the last one',
    clear: 'clear',
    confirm: 'It’s a Bingo!',
    reject: 'Not yet · keep playing',
  },

  prizes: {
    dialog: 'Prizes',
    nav: 'Prizes',
    eyebrow: (game, stage) =>
      stage === 'line' ? `Line prize · Game ${game}` : stage === 'bingo' ? `Full house prize · Game ${game}` : `Prize · Game ${game}`,
    short: (game, stage) =>
      stage === 'line' ? `Game ${game} · Line` : stage === 'bingo' ? `Game ${game} · Full house` : `Game ${game}`,
    close: 'Close',
  },

  shortcuts: {
    dialog: 'Keyboard shortcuts',
    title: 'Shortcuts',
    close: 'Close',
    space: 'Space',
    draw: 'Draw a number (again: skip)',
    bingo: 'Bingo? Opens the card check',
    board: 'Show the number board',
    prizes: 'Show the prizes',
    undo: 'Undo the last number',
    sound: 'Sound on / off',
    fullscreen: 'Full screen',
    help: 'Show / hide shortcuts (or H)',
    escape: 'Close panel / cancel',
  },

  offline: {
    ready: 'Ready to work without internet',
    preparing: 'Getting ready to work without internet… keep this page open',
    unsupported: 'This browser can’t save the game for use without internet',
    update: 'A new version is available.',
    updateNow: 'Update now',
  },
}
