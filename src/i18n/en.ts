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
    setup: 'Set up',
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

  setup: {
    title: 'Set up the bingo',
    welcome: 'Four steps and you’re ready. Everything is kept in this browser.',
    editIntro: 'Change whatever you like, then press Save.',
    playNow: 'Play now',
    playNowHint: 'Skip this and play with the basic options.',
    help: 'Help and suggestions',
    language: 'Game language',
    beta: 'beta',
    steps: 'Steps',
    stepOf: (n, total) => `Step ${n} of ${total}`,
    back: 'Back',
    next: 'Next',
    save: 'Save',
    cancel: 'Cancel',
    optional: 'optional',
    event: {
      title: 'The event',
      place: 'Parish or group',
      placeHint: 'Shown small above the title.',
      name: 'Title',
      nameHint: 'The big name on screen. For example: Christmas Bingo.',
      subtitle: 'Short line',
      subtitleHint: 'Shown next to the title, handwritten.',
      advanced: 'Advanced',
      credit: 'Show who made the game on the start screen',
    },
    theme: {
      title: 'The theme',
      legend: 'What the stage shows',
      intro: 'Changes the scene and the sounds, and the example title and prizes until you write your own. You can switch later, from Set up.',
    },
    format: {
      title: 'The cards',
      legend: 'Which cards are you playing with?',
      n90: '90 balls',
      n90Hint: 'Common in Portugal, Spain and the UK.',
      n75: '75 balls',
      n75Hint: 'Common in Brazil and the US. Every number is called with its column letter: B, I, N, G, O.',
      custom: 'Other',
      customHint: 'For home-made cards: the numbers go from 1 up to the last one you choose.',
      customMax: 'Last number',
      customError: (min, max) => `Choose a number from ${min} to ${max}.`,
    },
    prizes: {
      title: 'Prizes',
      intro: 'One prize per game, in the order of the games. With no prizes, the prizes button is hidden.',
      empty: 'No prizes yet.',
      add: 'Add a prize',
      name: 'Prize name',
      nameError: 'Type the prize’s name.',
      detail: 'Short line',
      items: 'What’s in it',
      itemsHint: 'One per line.',
      for: 'Prize for',
      forGame: 'the game',
      forLine: 'the line',
      forBingo: 'the full house',
      forHint: 'A line prize and the full house prize after it belong to the same game.',
      photo: 'Photo',
      addPhoto: 'Choose a photo',
      changePhoto: 'Change photo',
      removePhoto: 'Remove photo',
      photoAlt: 'What the photo shows',
      photoAltHint: 'For people using a screen reader.',
      photoError: 'That image couldn’t be opened. Try another one.',
      moveUp: 'Move up',
      moveDown: 'Move down',
      remove: 'Delete',
      actions: (label) => `Order of: ${label}`,
    },
    done: {
      title: 'All set',
      intro: 'You can change anything later from “Set up” on the start screen.',
      try: 'Try it',
      summaryTitle: 'Title',
      summaryTheme: 'Theme',
      summaryFormat: 'Cards',
      summaryPrizes: 'Prizes',
      summaryLanguage: 'Language',
      formatName: (kind, max) => (kind === '75' ? '75 balls (B, I, N, G, O)' : kind === 'custom' ? `1 to ${max}` : '90 balls'),
      prizeCount: (n) => (n === 0 ? 'No prizes' : `${n} ${plural(n, 'prize', 'prizes')}`),
    },
    file: {
      title: 'File',
      export: 'Save to a file',
      exportHint: 'To play on another computer or share with another community. The photos go inside.',
      import: 'Open a file',
      importHint: 'Set it up on another computer already? Open the file here.',
      opened: 'File opened. Check it and save.',
      notASetup: 'This file isn’t a Community Bingo setup.',
      newer: 'This file was made with a newer version of the game. Reload the page and try again.',
    },
    reset: {
      button: 'Reset everything',
      title: 'Reset everything?',
      body: 'Deletes the setup and prizes saved in this browser and goes back to the basic options.',
      confirm: 'Reset everything',
    },
    storageFull: 'This browser has no room to save it all. Use fewer photos or smaller ones.',
  },
}
