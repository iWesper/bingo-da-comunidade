import { describe, expect, it } from 'vitest'
import { resolveSettings } from '../settings/settings'
import { checkDraft, fromDraft, toDraft } from './draft'

const settings = resolveSettings({
  title: 'Bingo de Natal',
  format: 'custom',
  customMax: 40,
  prizes: [{ title: 'Cabaz', stage: 'line', items: ['Doces', 'Vela'], detail: 'para a família' }, { title: 'Presépio' }],
})

describe('setup drafts', () => {
  it('round-trips settings unchanged', () => {
    expect(fromDraft(toDraft(settings))).toEqual(settings)
  })

  it('tidies what was typed: trims text and drops blank lines and empty extras', () => {
    const draft = toDraft(settings)
    draft.title = '  Bingo de Natal  '
    draft.prizes[1] = { ...draft.prizes[1], title: ' Presépio ', detail: '  ', itemsText: '\n Figuras \n\n Musgo \n', alt: 'ignored without a photo' }
    expect(fromDraft(draft).prizes[1]).toEqual({ title: 'Presépio', items: ['Figuras', 'Musgo'] })
    expect(fromDraft(draft).title).toBe('Bingo de Natal')
  })

  it('flags a custom range out of bounds, but only for the custom format', () => {
    const draft = toDraft(settings)
    draft.customMaxText = '120'
    expect(checkDraft(draft)).toEqual({ customMax: 'customMax' })
    expect(checkDraft({ ...draft, format: '75' })).toEqual({})
    expect(checkDraft({ ...draft, customMaxText: '10' })).toEqual({})
    expect(checkDraft({ ...draft, customMaxText: '' })).toEqual({ customMax: 'customMax' })
  })

  it('flags prizes with no name, and checks one section at a time when asked', () => {
    const draft = toDraft(settings)
    draft.customMaxText = '5'
    draft.prizes[0].title = '   '
    const key = draft.prizes[0].key
    expect(checkDraft(draft)).toEqual({ customMax: 'customMax', [`prize-${key}`]: 'prizeName' })
    expect(checkDraft(draft, 'prizes')).toEqual({ [`prize-${key}`]: 'prizeName' })
    expect(checkDraft(draft, 'event')).toEqual({})
  })
})
