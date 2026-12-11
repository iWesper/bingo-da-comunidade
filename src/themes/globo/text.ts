import type { Language } from '../../i18n/languages'
import type { ThemeText } from '../types'

/** Globo: the wire bingo cage. Fits any event, any time of year. */
export const globoText: Record<Language, ThemeText> = {
  'pt-PT': {
    name: 'Globo',
    description: 'O globo de arame com as bolas. Serve para qualquer festa, em qualquer altura do ano.',
    title: 'Bingo',
    subtitle: 'da comunidade',
    prizes: [
      { title: 'Cabaz surpresa', items: ['Doces caseiros', 'Uma garrafa de sumo', 'E mais uma surpresa'] },
      { title: 'Prémio final', detail: 'para quem fizer o último bingo' },
    ],
    sound: 'Som (bolas a rodar, a cair, fanfarra no Bingo)',
    lite: 'Modo leve (globo em 2D, para computadores lentos)',
    undoBody: 'Volta para o globo e pode sair outra vez.',
  },
  en: {
    name: 'Bingo cage',
    description: 'The wire cage full of balls. Fits any event, any time of year.',
    title: 'Bingo',
    subtitle: 'everyone’s welcome',
    prizes: [
      { title: 'Surprise hamper', items: ['Homemade sweets', 'A bottle of juice', 'And one more surprise'] },
      { title: 'Grand prize', detail: 'for the last full house' },
    ],
    sound: 'Sound (balls tumbling and dropping, a fanfare on Bingo)',
    lite: 'Lite mode (2D cage, for slow computers)',
    undoBody: 'It goes back into the cage and can come out again.',
  },
  'pt-BR': {
    name: 'Globo',
    description: 'O globo de arame com as bolinhas. Serve para qualquer festa, em qualquer época do ano.',
    title: 'Bingo',
    subtitle: 'da comunidade',
    prizes: [
      { title: 'Cesta surpresa', items: ['Doces caseiros', 'Uma garrafa de suco', 'E mais uma surpresa'] },
      { title: 'Prêmio final', detail: 'para quem fizer a última cartela cheia' },
    ],
    sound: 'Som (bolinhas girando e caindo, fanfarra no Bingo)',
    lite: 'Modo leve (globo em 2D, para computadores lentos)',
    undoBody: 'Ela volta para o globo e pode sair de novo.',
  },
  es: {
    name: 'Bombo',
    description: 'El bombo de alambre con las bolas. Sirve para cualquier fiesta, en cualquier época del año.',
    title: 'Bingo',
    subtitle: 'de la comunidad',
    prizes: [
      { title: 'Cesta sorpresa', items: ['Dulces caseros', 'Una botella de zumo', 'Y una sorpresa más'] },
      { title: 'Premio final', detail: 'para quien cante el último bingo' },
    ],
    sound: 'Sonido (bolas girando y cayendo, fanfarria con el Bingo)',
    lite: 'Modo ligero (bombo en 2D, para equipos lentos)',
    undoBody: 'Vuelve al bombo y puede salir otra vez.',
  },
}
