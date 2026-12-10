import { describe, expect, it } from 'vitest'
import type { BingoConfig } from '../config'
import { parseSetup, resolveSettings, SETUP_VERSION, toSetupFile } from './settings'

const DEFAULTS: BingoConfig = { place: 'Paróquia', title: 'Bingo', subtitle: 'da festa', showCredit: true, prizes: [] }

describe('resolveSettings', () => {
  it('uses the defaults when nothing is saved', () => {
    expect(resolveSettings(null, DEFAULTS)).toEqual({ ...DEFAULTS, format: '90', customMax: 30 })
  })

  it('lets a saved setup override field by field', () => {
    const s = resolveSettings({ title: 'Natal', prizes: [{ title: 'Cabaz' }] }, DEFAULTS)
    expect(s).toEqual({ ...DEFAULTS, format: '90', customMax: 30, title: 'Natal', prizes: [{ title: 'Cabaz' }] })
  })

  it('keeps the default title when the saved one is blank', () => {
    expect(resolveSettings({ title: '   ' }, DEFAULTS).title).toBe('Bingo')
  })
})

describe('parseSetup', () => {
  it('reads back what toSetupFile wrote', () => {
    const settings = { title: 'Natal', showCredit: false, prizes: [{ title: 'Cabaz', items: ['Vela'] }] }
    const file = JSON.parse(JSON.stringify(toSetupFile(settings)))
    expect(parseSetup(file)).toEqual({ ok: true, settings })
  })

  it('rejects anything that is not a setup for this game', () => {
    for (const raw of [null, 'x', [], {}, { app: 'other', version: 1, settings: {} }, { app: 'bingo-da-comunidade', settings: {} }]) {
      expect(parseSetup(raw)).toEqual({ ok: false, error: 'not-a-setup' })
    }
  })

  it('rejects a file saved by a newer version', () => {
    expect(parseSetup({ app: 'bingo-da-comunidade', version: SETUP_VERSION + 1, settings: {} })).toEqual({
      ok: false,
      error: 'newer-version',
    })
  })

  it('reads the format, keeps a custom range in bounds and ignores unknown formats', () => {
    const file = (settings: object) => ({ app: 'bingo-da-comunidade', version: 1, settings })
    expect(parseSetup(file({ format: '75', prizes: [{ title: 'Cabaz', stage: 'line' }] }))).toEqual({
      ok: true,
      settings: { format: '75', prizes: [{ title: 'Cabaz', stage: 'line' }] },
    })
    expect(parseSetup(file({ format: 'custom', customMax: 500 }))).toEqual({ ok: true, settings: { format: 'custom', customMax: 99 } })
    expect(parseSetup(file({ format: '100' }))).toEqual({ ok: true, settings: {} })
  })

  it('reads a language the game speaks and ignores any other', () => {
    const file = (settings: object) => ({ app: 'bingo-da-comunidade', version: 1, settings })
    expect(parseSetup(file({ language: 'pt-BR' }))).toEqual({ ok: true, settings: { language: 'pt-BR' } })
    expect(parseSetup(file({ language: 'fr' }))).toEqual({ ok: true, settings: {} })
  })

  it('drops wrong fields and keeps the good ones', () => {
    const raw = { app: 'bingo-da-comunidade', version: 1, settings: { title: 42, subtitle: 'ok', showCredit: 'yes', prizes: [{ detail: 'no title' }] } }
    expect(parseSetup(raw)).toEqual({ ok: true, settings: { subtitle: 'ok' } })
  })
})
