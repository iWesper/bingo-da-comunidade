import type { Prize } from '../config'
import { CUSTOM_DEFAULT, CUSTOM_MAX, CUSTOM_MIN } from '../game/format'
import type { Settings } from '../settings/settings'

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

export function toDraft(settings: Settings): Draft {
  const { prizes, customMax, ...rest } = settings
  return {
    ...rest,
    customMaxText: String(customMax),
    prizes: prizes.map(({ items, ...p }) => ({ ...p, key: newPrizeKey(), itemsText: (items ?? []).join('\n') })),
  }
}

const clean = (s: string | undefined) => s?.trim() || undefined

/** The settings a draft stands for. Call after `checkDraft` found nothing wrong. */
export function fromDraft(draft: Draft): Settings {
  const { prizes, customMaxText, ...rest } = draft
  return {
    ...rest,
    place: rest.place.trim(),
    title: rest.title.trim(),
    subtitle: rest.subtitle.trim(),
    customMax: Number(customMaxText) || CUSTOM_DEFAULT,
    prizes: prizes.map(({ itemsText, ...p }) => {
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
    }),
  }
}

/** Fields with a problem, by id: 'customMax', or 'prize-<key>' for a prize with no name. */
export type DraftErrors = Partial<Record<string, 'customMax' | 'prizeName'>>

export type Section = 'event' | 'format' | 'prizes'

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
