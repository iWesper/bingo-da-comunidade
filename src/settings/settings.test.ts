import { describe, expect, it } from 'vitest'
import type { BingoConfig } from '../config'
import { isSafeImage, parseSetup, resolveSettings, SETUP_VERSION, setupFileName, toSetupFile } from './settings'

const DEFAULTS: BingoConfig = { place: 'Paróquia', title: 'Bingo', subtitle: 'da festa', showCredit: true, prizes: [] }

describe('resolveSettings', () => {
  it('uses the defaults when nothing is saved', () => {
    expect(resolveSettings(null, DEFAULTS, 'pt-PT')).toEqual({ ...DEFAULTS, theme: 'globo', format: '90', customMax: 30 })
  })

  it('lets a saved setup override field by field', () => {
    const s = resolveSettings({ title: 'Natal', prizes: [{ title: 'Cabaz' }] }, DEFAULTS, 'pt-PT')
    expect(s).toEqual({ ...DEFAULTS, theme: 'globo', format: '90', customMax: 30, title: 'Natal', prizes: [{ title: 'Cabaz' }] })
  })

  it('keeps the default title when the saved one is blank', () => {
    expect(resolveSettings({ title: '   ' }, DEFAULTS, 'pt-PT').title).toBe('Bingo')
  })

  it('fills in what nothing sets from the theme, in the game’s language', () => {
    const bare: BingoConfig = { place: '', showCredit: true }
    expect(resolveSettings(null, bare, 'pt-PT')).toMatchObject({ theme: 'globo', title: 'Bingo', subtitle: 'da comunidade' })
    const roaster = resolveSettings({ theme: 'castanhas' }, bare, 'pt-PT')
    expect(roaster).toMatchObject({ title: 'Magusto', subtitle: 'e castanhas quentes…' })
    expect(roaster.prizes[0].title).toBe('Cabaz surpresa')
    expect(resolveSettings({ theme: 'castanhas' }, bare, 'en').subtitle).toBe('and hot roasted chestnuts…')
    // a chosen language wins over the browser's
    expect(resolveSettings({ theme: 'castanhas', language: 'es' }, bare, 'en').title).toBe('Magosto')
    // an empty subtitle or prize list is a choice, not a gap
    expect(resolveSettings({ subtitle: '', prizes: [] }, bare, 'pt-PT')).toMatchObject({ subtitle: '', prizes: [] })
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

  it('keeps a known theme and drops an unknown one', () => {
    const file = (settings: object) => ({ app: 'bingo-da-comunidade', version: 1, settings })
    expect(parseSetup(file({ theme: 'castanhas' }))).toEqual({ ok: true, settings: { theme: 'castanhas' } })
    expect(parseSetup(file({ theme: 'neon' }))).toEqual({ ok: true, settings: {} })
  })

  it('drops wrong fields and keeps the good ones', () => {
    const raw = { app: 'bingo-da-comunidade', version: 1, settings: { title: 42, subtitle: 'ok', showCredit: 'yes', prizes: [{ detail: 'no title' }] } }
    expect(parseSetup(raw)).toEqual({ ok: true, settings: { subtitle: 'ok' } })
  })
})

describe('isSafeImage', () => {
  it('accepts embedded photos and files inside the app', () => {
    expect(isSafeImage('data:image/jpeg;base64,/9j/4AAQ+/=')).toBe(true)
    expect(isSafeImage('data:image/png;base64,iVBORw0KGgo=')).toBe(true)
    expect(isSafeImage('local/prizes/cabaz.webp')).toBe(true)
  })

  it('refuses anything that would reach the internet or run code', () => {
    expect(isSafeImage('https://example.com/a.jpg')).toBe(false)
    expect(isSafeImage('//example.com/a.jpg')).toBe(false)
    expect(isSafeImage('/local/a.jpg')).toBe(false)
    expect(isSafeImage('../secret.png')).toBe(false)
    expect(isSafeImage('javascript:alert(1)')).toBe(false)
    expect(isSafeImage('data:image/svg+xml;base64,PHN2Zz4=')).toBe(false)
    expect(isSafeImage('data:text/html;base64,PGgxPg==')).toBe(false)
  })

  it('keeps a prize that has no name yet: the game asks for it before starting', () => {
    const file = { app: 'bingo-da-comunidade', version: 1, settings: { prizes: [{ title: 'Cabaz' }, { title: '' }] } }
    expect(parseSetup(file)).toEqual({ ok: true, settings: { prizes: [{ title: 'Cabaz' }, { title: '' }] } })
  })

  it('drops an unsafe photo from a setup file but keeps the prize', () => {
    const file = { app: 'bingo-da-comunidade', version: 1, settings: { prizes: [{ title: 'Cabaz', image: 'https://example.com/x.jpg' }] } }
    expect(parseSetup(file)).toEqual({ ok: true, settings: { prizes: [{ title: 'Cabaz' }] } })
  })
})

describe('setupFileName', () => {
  it('names the file after the event, without accents or symbols', () => {
    expect(setupFileName('Magusto')).toBe('bingo-magusto.json')
    expect(setupFileName('Bingo de Natal')).toBe('bingo-de-natal.json')
    expect(setupFileName('São Martinho & Cª!')).toBe('bingo-sao-martinho-c.json')
    expect(setupFileName('   ')).toBe('bingo.json')
  })
})
