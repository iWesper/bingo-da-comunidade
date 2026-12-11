import { castanhas } from './castanhas'
import { globo } from './globo'
import type { Theme, ThemeId } from './types'

/**
 * Every theme the game can show. To add one: a folder next to these with its text,
 * a 2D scene (required), sounds and optionally a 3D scene; then list it here and in
 * ./catalog.ts. CONTRIBUTING.md walks through it.
 */
export const THEMES: Record<ThemeId, Theme> = { globo, castanhas }
