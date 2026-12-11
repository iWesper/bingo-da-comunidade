import { lazy } from 'react'
import { crack, pop, rattle } from '../../sound/sfx'
import type { Theme } from '../types'
import Stage2D from './Stage2D'

export const castanhas: Theme = {
  id: 'castanhas',
  Stage2D,
  Stage3D: lazy(() => import('./Stage3D')),
  sounds: { rattle, pop, land: (ctx, out, t) => crack(ctx, out, t) },
}
