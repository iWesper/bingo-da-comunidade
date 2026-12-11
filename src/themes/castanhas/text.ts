import type { Language } from '../../i18n/languages'
import type { ThemeText } from '../types'

/** Castanhas: the clay chestnut roaster over the fire, for a Magusto or any autumn night. */
export const castanhasText: Record<Language, ThemeText> = {
  'pt-PT': {
    name: 'Castanhas',
    description: 'Um assador de barro ao lume. Para o Magusto e as noites de outono.',
    title: 'Magusto',
    subtitle: 'e castanhas quentes…',
    prizes: [
      { title: 'Cabaz surpresa', items: ['Doces caseiros', 'Uma vela', 'Chá de inverno', 'E mais uma surpresa'] },
      { title: 'Prémio final', detail: 'para quem fizer o último bingo' },
    ],
    sound: 'Som (chocalhar, estalar, fanfarra no Bingo)',
    lite: 'Modo leve (assador em 2D, para computadores lentos)',
    undoBody: 'Volta para o assador e pode sair outra vez.',
  },
  en: {
    name: 'Chestnuts',
    description: 'A clay roaster over the fire. For autumn evenings and harvest festivals.',
    title: 'Bingo',
    subtitle: 'and hot roasted chestnuts…',
    prizes: [
      { title: 'Surprise hamper', items: ['Homemade sweets', 'A candle', 'Winter tea', 'And one more surprise'] },
      { title: 'Grand prize', detail: 'for the last full house' },
    ],
    sound: 'Sound (rattling, crackling, a fanfare on Bingo)',
    lite: 'Lite mode (2D roaster, for slow computers)',
    undoBody: 'It goes back into the roaster and can come out again.',
  },
  'pt-BR': {
    name: 'Castanhas',
    description: 'Um assador de barro no fogo. Para as festas de outono e as noites frias.',
    title: 'Bingo',
    subtitle: 'e castanhas quentinhas…',
    prizes: [
      { title: 'Cesta surpresa', items: ['Doces caseiros', 'Uma vela', 'Chá de inverno', 'E mais uma surpresa'] },
      { title: 'Prêmio final', detail: 'para quem fizer a última cartela cheia' },
    ],
    sound: 'Som (chacoalhar, estalar, fanfarra no Bingo)',
    lite: 'Modo leve (assador em 2D, para computadores lentos)',
    undoBody: 'Ele volta para o assador e pode sair de novo.',
  },
  es: {
    name: 'Castañas',
    description: 'Un tostador de barro al fuego. Para el Magosto y las noches de otoño.',
    title: 'Magosto',
    subtitle: 'y castañas asadas…',
    prizes: [
      { title: 'Cesta sorpresa', items: ['Dulces caseros', 'Una vela', 'Té de invierno', 'Y una sorpresa más'] },
      { title: 'Premio final', detail: 'para quien cante el último bingo' },
    ],
    sound: 'Sonido (traqueteo, chasquidos, fanfarria con el Bingo)',
    lite: 'Modo ligero (tostador en 2D, para equipos lentos)',
    undoBody: 'Vuelve al tostador y puede salir otra vez.',
  },
}
