import type { BingoConfig } from '../config'

/**
 * The bingo as it was first played: the RH+ Magusto at Capela de São José,
 * November 2026. Kept as a real-world example of a full event. The prize photos
 * aren't in the repository: put your own in public/local/prizes/, and prizes
 * without a photo show as text.
 */
export const MAGUSTO_2026: BingoConfig = {
  place: 'Capela de São José',
  title: 'Magusto',
  subtitle: 'das memórias…',
  showCredit: true,
  theme: 'castanhas',
  prizes: [
    {
      title: 'Cabaz de bem-estar',
      items: ['Vela aromática', 'Brincos em resina', 'Creme de mãos', 'Hidratante labial', 'Sabonete líquido'],
      image: 'local/prizes/cabaz.webp',
      alt: 'Cesto de bambu com vela, creme de mãos, hidratante labial, sabonete líquido e brincos',
    },
    {
      title: 'Colar de prata',
      image: 'local/prizes/colar.webp',
      alt: 'Colar de prata com pendente comprido, numa caixa preta',
    },
  ],
}
