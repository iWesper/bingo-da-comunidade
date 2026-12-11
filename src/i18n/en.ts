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
    setup: 'Customize',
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
    title: 'Customize',
    hint: 'This is an example. Change the title, theme and prizes in Customize.',
    autosave: 'Saved in this browser as you go.',
    done: 'Done',
    back: 'Back',
    language: 'Game language',
    beta: 'beta',
    optional: 'optional',
    gameOn: 'A game is under way. The title, theme and prizes change right away; changing the cards starts a new game.',
    summaries: {
      event: (parts) => parts.join(' · ') || 'No title',
      file: 'Take this setup to another computer',
    },
    incomplete: (n) => (n === 1 ? '1 prize has no name' : `${n} prizes have no name`),
    test: 'Test sound and picture',
    testHint: 'Plays a sound and shows the whole stage, to check the projector and speakers.',
    testBack: 'Press any key or tap the screen to go back.',
    viewStage: 'See the stage',
    backToPanel: 'Back to Customize',
    help: {
      open: 'Help',
      title: 'Questions or ideas?',
      text: 'Write to this address:',
      copy: 'Copy',
      copied: 'Copied.',
      guide: 'How to use the game',
    },
    reset: 'Restore the example',
    resetDone: 'The example is back.',
    undo: 'Undo',
    event: {
      title: 'The event',
      place: 'Who’s hosting?',
      placeHint: 'For example, St Joseph’s Parish. Shown small above the title.',
      name: 'What’s the big title?',
      nameHint: 'For example, Christmas Bingo.',
      subtitle: 'And a short line?',
      subtitleHint: 'Shown next to the title, handwritten. Leave it empty to hide it.',
      credit: 'Show who made the game',
    },
    theme: {
      title: 'The theme',
      legend: 'What the stage shows',
      intro: 'Changes the scene and the sounds. The example title and prizes change too, until you write your own.',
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
      name: (kind, max) => (kind === '75' ? '75 balls (B, I, N, G, O)' : kind === 'custom' ? `1 to ${max}` : '90 balls'),
      newGame: {
        title: 'Start a new game?',
        body: 'With other cards, the numbers already drawn no longer count.',
        confirm: 'Change and start again',
      },
    },
    prizes: {
      title: 'The prizes',
      intro: 'One prize per game, in this order. Drag to change the order. With no prizes, the prizes button is hidden.',
      count: (n) => (n === 0 ? 'No prizes' : `${n} ${plural(n, 'prize', 'prizes')}`),
      empty: 'No prizes yet.',
      add: 'Add a prize',
      name: 'Prize name',
      nameError: 'Type the prize’s name.',
      noName: 'No name',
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
      changePhoto: 'Change the photo',
      removePhoto: 'Remove the photo',
      photoAlt: 'What the photo shows',
      photoAltHint: 'For people using a screen reader.',
      photoError: 'That image couldn’t be opened. Try another one.',
      moveUp: 'Move up',
      moveDown: 'Move down',
      remove: 'Delete this prize',
      removed: (name) => `“${name}” deleted.`,
    },
    file: {
      title: 'File',
      intro: 'Saves everything to a file, photos included, to open on another computer or share with another community.',
      export: 'Save to a file',
      import: 'Open a file',
      importHint: 'Opening a file replaces what’s here. You can undo it right after.',
      opened: 'File opened.',
      notASetup: 'This file isn’t a Community Bingo setup.',
      newer: 'This file was made with a newer version of the game. Reload the page and try again.',
    },
    storageFull: 'This browser has no room to save it all. Use fewer photos or smaller ones.',
  },
}
