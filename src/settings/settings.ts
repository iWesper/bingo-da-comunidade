import { CONFIG, type BingoConfig, type Prize } from '../config'
import { clampCustom, CUSTOM_DEFAULT, FORMATS, type FormatKind } from '../game/format'
import { browserLanguages, detectLanguage, isLanguage, type Language } from '../i18n/languages'
import { DEFAULT_THEME, isThemeId, themeText } from '../themes/catalog'

/**
 * Everything the game reads to set itself up. The defaults come from
 * src/config.ts; a setup saved in the browser (or loaded from a setup file)
 * overrides them field by field. Whatever neither sets (title, subtitle,
 * prizes) comes from the theme, in the game's language.
 */
export type Settings = Required<Pick<BingoConfig, 'format' | 'customMax' | 'theme' | 'title' | 'subtitle' | 'prizes'>> &
  Omit<BingoConfig, 'format' | 'customMax' | 'theme' | 'title' | 'subtitle' | 'prizes'>

/** A setup as stored: only what the organiser chose. Left-out fields follow the defaults. */
export type SavedSettings = Partial<Settings>

/** Bumped whenever the setup file changes shape. Older files keep opening. */
export const SETUP_VERSION = 1

const APP = 'bingo-da-comunidade'

/** A setup as saved in the browser or exported to a file. */
export interface SetupFile {
  app: typeof APP
  version: number
  settings: SavedSettings
}

export type SetupError =
  /** Not JSON, or not a setup file for this game. */
  | 'not-a-setup'
  /** Saved by a newer version of the game: update the game to open it. */
  | 'newer-version'

export type ParsedSetup = { ok: true; settings: SavedSettings } | { ok: false; error: SetupError }

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isString = (v: unknown): v is string => typeof v === 'string'

/**
 * A prize photo is either a photo embedded in the setup (a JPEG, PNG or WebP
 * data URL) or a file inside public/, such as 'local/prizes/cabaz.webp'.
 * Anything else, above all a web address, is refused: a setup file shared by
 * someone else must never make the game reach out to the internet.
 */
export function isSafeImage(v: unknown): v is string {
  if (!isString(v)) return false
  if (v.startsWith('data:')) return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)
  return /^[\w-]+(\/[\w.-]+)*\.(jpe?g|png|webp|avif)$/i.test(v)
}

/** Where the browser loads a prize photo from. */
export function imageSrc(image: string): string {
  return image.startsWith('data:') ? image : `${import.meta.env.BASE_URL}${image}`
}

/** A file name for an exported setup, from the event's title: "bingo-de-natal.json". */
export function setupFileName(title: string): string {
  const slug = title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/, '')
  if (!slug) return 'bingo.json'
  return `${slug.startsWith('bingo') ? slug : `bingo-${slug}`}.json`
}

function parsePrize(raw: unknown): Prize | null {
  // A prize can be saved before it has a name: the game won't start until it does.
  if (!isRecord(raw) || !isString(raw.title)) return null
  const prize: Prize = { title: raw.title }
  if (isString(raw.detail)) prize.detail = raw.detail
  if (Array.isArray(raw.items) && raw.items.every(isString)) prize.items = raw.items
  if (isSafeImage(raw.image)) prize.image = raw.image
  if (isString(raw.alt)) prize.alt = raw.alt
  if (raw.stage === 'line' || raw.stage === 'bingo') prize.stage = raw.stage
  return prize
}

/**
 * Keeps only the fields that are present and well-formed. A wrong field is
 * dropped (its default is used) rather than rejecting the whole setup.
 */
function pickSettings(raw: Record<string, unknown>): SavedSettings {
  const out: SavedSettings = {}
  for (const key of ['place', 'title', 'subtitle'] as const) if (isString(raw[key])) out[key] = raw[key]
  if (typeof raw.showCredit === 'boolean') out.showCredit = raw.showCredit
  if (FORMATS.includes(raw.format as FormatKind)) out.format = raw.format as FormatKind
  if (typeof raw.customMax === 'number') out.customMax = clampCustom(raw.customMax)
  if (isLanguage(raw.language)) out.language = raw.language
  if (isThemeId(raw.theme)) out.theme = raw.theme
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
export function toSetupFile(settings: SavedSettings): SetupFile {
  return { app: APP, version: SETUP_VERSION, settings }
}

/** The language the game ends up speaking: the one chosen, or else the browser's. */
export const languageOf = (settings: Pick<BingoConfig, 'language'>, browser = detectLanguage(browserLanguages())): Language =>
  settings.language ?? browser

/**
 * The defaults with a saved setup on top, and the theme's words for anything
 * neither of them sets. A blank title falls back too.
 */
export function resolveSettings(saved: SavedSettings | null, defaults: BingoConfig = CONFIG, browser?: Language): Settings {
  const merged = { ...defaults, ...saved }
  const theme = merged.theme ?? DEFAULT_THEME
  const words = themeText(theme, languageOf(merged, browser))
  return {
    ...merged,
    theme,
    format: merged.format ?? '90',
    customMax: clampCustom(merged.customMax ?? CUSTOM_DEFAULT),
    title: merged.title?.trim() || words.title,
    subtitle: merged.subtitle ?? words.subtitle,
    prizes: merged.prizes ?? words.prizes,
  }
}
