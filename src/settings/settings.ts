import { CONFIG, type BingoConfig, type Prize } from '../config'
import { clampCustom, CUSTOM_DEFAULT, FORMATS, type FormatKind } from '../game/format'
import { isLanguage } from '../i18n/languages'

/**
 * Everything the game reads to set itself up. The defaults come from
 * src/config.ts; a setup saved in the browser (or loaded from a setup file)
 * overrides them field by field.
 */
export type Settings = Required<Pick<BingoConfig, 'format' | 'customMax'>> & Omit<BingoConfig, 'format' | 'customMax'>

/** Bumped whenever the setup file changes shape. Older files keep opening. */
export const SETUP_VERSION = 1

const APP = 'bingo-da-comunidade'

/** A setup as saved in the browser or exported to a file. */
export interface SetupFile {
  app: typeof APP
  version: number
  settings: Partial<Settings>
}

export type SetupError =
  /** Not JSON, or not a setup file for this game. */
  | 'not-a-setup'
  /** Saved by a newer version of the game: update the game to open it. */
  | 'newer-version'

export type ParsedSetup = { ok: true; settings: Partial<Settings> } | { ok: false; error: SetupError }

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isString = (v: unknown): v is string => typeof v === 'string'

function parsePrize(raw: unknown): Prize | null {
  if (!isRecord(raw) || !isString(raw.title) || !raw.title.trim()) return null
  const prize: Prize = { title: raw.title }
  if (isString(raw.detail)) prize.detail = raw.detail
  if (Array.isArray(raw.items) && raw.items.every(isString)) prize.items = raw.items
  if (isString(raw.image)) prize.image = raw.image
  if (isString(raw.alt)) prize.alt = raw.alt
  if (raw.stage === 'line' || raw.stage === 'bingo') prize.stage = raw.stage
  return prize
}

/**
 * Keeps only the fields that are present and well-formed. A wrong field is
 * dropped (its default is used) rather than rejecting the whole setup.
 */
function pickSettings(raw: Record<string, unknown>): Partial<Settings> {
  const out: Partial<Settings> = {}
  for (const key of ['place', 'title', 'subtitle'] as const) if (isString(raw[key])) out[key] = raw[key]
  if (typeof raw.showCredit === 'boolean') out.showCredit = raw.showCredit
  if (FORMATS.includes(raw.format as FormatKind)) out.format = raw.format as FormatKind
  if (typeof raw.customMax === 'number') out.customMax = clampCustom(raw.customMax)
  if (isLanguage(raw.language)) out.language = raw.language
  if (Array.isArray(raw.prizes)) {
    const prizes = raw.prizes.map(parsePrize)
    if (prizes.every((p) => p !== null)) out.prizes = prizes
  }
  return out
}

/** Reads a setup file's contents (already JSON-parsed). */
export function parseSetup(raw: unknown): ParsedSetup {
  if (!isRecord(raw) || raw.app !== APP || !Number.isInteger(raw.version) || !isRecord(raw.settings)) {
    return { ok: false, error: 'not-a-setup' }
  }
  if ((raw.version as number) > SETUP_VERSION) return { ok: false, error: 'newer-version' }
  return { ok: true, settings: pickSettings(raw.settings) }
}

/** Wraps settings for saving or exporting. */
export function toSetupFile(settings: Partial<Settings>): SetupFile {
  return { app: APP, version: SETUP_VERSION, settings }
}

/** The defaults with a saved setup on top. A blank title falls back to the default. */
export function resolveSettings(saved: Partial<Settings> | null, defaults: BingoConfig = CONFIG): Settings {
  const merged: Settings = { format: '90', customMax: CUSTOM_DEFAULT, ...defaults, ...saved }
  if (!merged.title.trim()) merged.title = defaults.title
  merged.customMax = clampCustom(merged.customMax)
  return merged
}
