import { lazy } from 'react'
import type { Theme } from '../types'
import { globoSounds } from './sounds'
import Stage2D from './Stage2D'

export const globo: Theme = {
  id: 'globo',
  Stage2D,
  Stage3D: lazy(() => import('./Stage3D')),
  sounds: globoSounds,
}
