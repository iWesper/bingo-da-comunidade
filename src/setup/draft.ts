import type { Prize } from '../config'
import { CUSTOM_DEFAULT, CUSTOM_MAX, CUSTOM_MIN } from '../game/format'
import type { Language } from '../i18n/languages'
import type { SavedSettings, Settings } from '../settings/settings'
import { themeText } from '../themes/catalog'
import type { ThemeText } from '../themes/types'

/** A prize while it's being edited: its "what's in it" lines stay as typed. */
export interface PrizeDraft extends Omit<Prize, 'items'> {
  /** Stable key for the list while prizes are added, moved and removed. */
  key: number
  itemsText: string
}

/** The setup while it's being edited. Numbers stay as typed until they're checked. */
export interface Draft extends Omit<Settings, 'prizes' | 'customMax'> {
  customMaxText: string
  prizes: PrizeDraft[]
}

let nextKey = 1
export const newPrizeKey = () => nextKey++

const toPrizeDrafts = (prizes: Prize[]): PrizeDraft[] =>
  prizes.map(({ items, ...p }) => ({ ...p, key: newPrizeKey(), itemsText: (items ?? []).join('\n') }))

export function toDraft(settings: Settings): Draft {
  const { prizes, customMax, ...rest } = settings
  return { ...rest, customMaxText: String(customMax), prizes: toPrizeDrafts(prizes) }
}

const clean = (s: string | undefined) => s?.trim() || undefined

function fromPrizeDrafts(prizes: PrizeDraft[]): Prize[] {
  return prizes.map(({ itemsText, ...p }) => {
    const prize: Prize = { title: p.title.trim() }
    const items = itemsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
    if (p.stage) prize.stage = p.stage
    if (clean(p.detail)) prize.detail = clean(p.detail)
    if (items.length) prize.items = items
    if (p.image) prize.image = p.image
    if (p.image && clean(p.alt)) prize.alt = clean(p.alt)
    return prize
  })
}

/** Same prizes, whatever order their fields were written in. */
const canon = (prizes: Prize[]) =>
  JSON.stringify(prizes.map((p) => [p.title, p.stage, p.detail, p.items, p.image, p.alt]))

/** The theme's words for a draft: what a field shows until the organiser writes their own. */
const wordsFor = (d: Pick<Draft, 'theme' | 'language'>, browser: Language): ThemeText => themeText(d.theme, d.language ?? browser)

/**
 * Applies an edit. When the theme or language changes, a title, subtitle or prize list
 * that still shows the theme's own words changes with it; anything the organiser wrote stays.
 */
export function applyChange(draft: Draft, patch: Partial<Draft>, browser: Language): Draft {
  const next = { ...draft, ...patch }
  if (!('theme' in patch) && !('language' in patch)) return next
  const before = wordsFor(draft, browser)
  const after = wordsFor(next, browser)
  if (!('title' in patch) && next.title.trim() === before.title) next.title = after.title
  if (!('subtitle' in patch) && next.subtitle.trim() === before.subtitle) next.subtitle = after.subtitle
  if (!('prizes' in patch) && canon(fromPrizeDrafts(next.prizes)) === canon(before.prizes)) next.prizes = toPrizeDrafts(after.prizes)
  return next
}

/**
 * The setup a draft stands for, ready to save. Call after `checkDraft` found nothing wrong.
 * Fields still showing the theme's words are left out, so they keep following the theme
 * and the language.
 */
export function fromDraft(draft: Draft, browser: Language): SavedSettings {
  const { prizes, customMaxText, ...rest } = draft
  const words = wordsFor(draft, browser)
  const out: SavedSettings = {
    ...rest,
    place: rest.place.trim(),
    title: rest.title.trim(),
    subtitle: rest.subtitle.trim(),
    customMax: Number(customMaxText) || CUSTOM_DEFAULT,
    prizes: fromPrizeDrafts(prizes),
  }
  if (out.title === words.title) delete out.title
  if (out.subtitle === words.subtitle) delete out.subtitle
  if (canon(out.prizes!) === canon(words.prizes)) delete out.prizes
  return out
}

/** Fields with a problem, by id: 'customMax', or 'prize-<key>' for a prize with no name. */
export type DraftErrors = Partial<Record<string, 'customMax' | 'prizeName'>>

export type Section = 'event' | 'theme' | 'format' | 'prizes'

export function checkDraft(draft: Draft, only?: Section): DraftErrors {
  const errors: DraftErrors = {}
  if (!only || only === 'format') {
    const n = Number(draft.customMaxText)
    if (draft.format === 'custom' && !(Number.isInteger(n) && n >= CUSTOM_MIN && n <= CUSTOM_MAX)) errors.customMax = 'customMax'
  }
  if (!only || only === 'prizes') {
    for (const p of draft.prizes) if (!p.title.trim()) errors[`prize-${p.key}`] = 'prizeName'
  }
  return errors
}
