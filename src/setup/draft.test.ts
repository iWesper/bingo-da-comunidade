import { describe, expect, it } from 'vitest'
import { resolveSettings } from '../settings/settings'
import { applyChange, checkDraft, fromDraft, toDraft } from './draft'

const PT = 'pt-PT' as const
const settings = resolveSettings({
  title: 'Bingo de Natal',
  format: 'custom',
  customMax: 40,
  prizes: [{ title: 'Cabaz', stage: 'line', items: ['Doces', 'Vela'], detail: 'para a família' }, { title: 'Presépio' }],
}, undefined, PT)

describe('setup drafts', () => {
  it('round-trips settings unchanged', () => {
    expect(resolveSettings(fromDraft(toDraft(settings), PT), undefined, PT)).toEqual(settings)
  })

  it('leaves out what still shows the theme’s words, so it keeps following the theme', () => {
    const plain = resolveSettings(null, undefined, PT)
    const saved = fromDraft(toDraft(plain), PT)
    expect(saved).not.toHaveProperty('title')
    expect(saved).not.toHaveProperty('subtitle')
    expect(saved).not.toHaveProperty('prizes')
    expect(resolveSettings(saved, undefined, 'en').title).toBe('Bingo')
  })

  it('swaps the theme’s words when the theme or language changes, but keeps what was written', () => {
    const plain = toDraft(resolveSettings({ theme: 'globo' }, undefined, PT))
    const roaster = applyChange(plain, { theme: 'castanhas' }, PT)
    expect(roaster.title).toBe('Magusto')
    expect(roaster.subtitle).toBe('e castanhas quentes…')
    expect(roaster.prizes[0].title).toBe('Cabaz surpresa')
    expect(roaster.prizes[0].itemsText).toContain('Chá de inverno')
    expect(applyChange(roaster, { language: 'es' }, PT).title).toBe('Magosto')

    const written = applyChange(plain, { title: 'Arraial' }, PT)
    const moved = applyChange(written, { theme: 'castanhas' }, PT)
    expect(moved.title).toBe('Arraial')
    expect(moved.subtitle).toBe('e castanhas quentes…')
  })

  it('tidies what was typed: trims text and drops blank lines and empty extras', () => {
    const draft = toDraft(settings)
    draft.title = '  Bingo de Natal  '
    draft.prizes[1] = { ...draft.prizes[1], title: ' Presépio ', detail: '  ', itemsText: '\n Figuras \n\n Musgo \n', alt: 'ignored without a photo' }
    expect(fromDraft(draft, PT).prizes![1]).toEqual({ title: 'Presépio', items: ['Figuras', 'Musgo'] })
    expect(fromDraft(draft, PT).title).toBe('Bingo de Natal')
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
