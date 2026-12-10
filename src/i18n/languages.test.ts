import { describe, expect, it } from 'vitest'
import { ordinal } from './en'
import { detectLanguage, isLanguage, LANGUAGES, messagesFor } from './languages'

describe('detectLanguage', () => {
  it('tells Brazilian Portuguese from the rest', () => {
    expect(detectLanguage(['pt-BR'])).toBe('pt-BR')
    expect(detectLanguage(['pt-br', 'en'])).toBe('pt-BR')
    expect(detectLanguage(['pt-PT'])).toBe('pt-PT')
    expect(detectLanguage(['pt'])).toBe('pt-PT')
    expect(detectLanguage(['pt-AO'])).toBe('pt-PT')
  })

  it('reads Spanish and English from any country', () => {
    expect(detectLanguage(['es-MX'])).toBe('es')
    expect(detectLanguage(['es'])).toBe('es')
    expect(detectLanguage(['en-US'])).toBe('en')
    expect(detectLanguage(['en-GB'])).toBe('en')
  })

  it('takes the first preference the game speaks', () => {
    expect(detectLanguage(['fr-FR', 'es-ES', 'en'])).toBe('es')
    expect(detectLanguage(['de', 'pt-BR'])).toBe('pt-BR')
  })

  it('falls back to English for other languages, and to pt-PT with no preference', () => {
    expect(detectLanguage(['fr-FR', 'de'])).toBe('en')
    expect(detectLanguage([])).toBe('pt-PT')
  })

  it('does not mistake look-alike codes', () => {
    expect(detectLanguage(['ptx', 'esperanto', 'eng'])).toBe('en')
  })
})

describe('languages', () => {
  it('has messages for every listed language, tagged with its code', () => {
    for (const { code } of LANGUAGES) expect(messagesFor(code).lang).toBe(code)
  })

  it('recognises only the listed codes', () => {
    expect(isLanguage('pt-BR')).toBe(true)
    expect(isLanguage('fr')).toBe(false)
    expect(isLanguage(undefined)).toBe(false)
  })

  it('names prizes with each country’s bingo words', () => {
    expect(messagesFor('pt-PT').prizes.eyebrow(1, 'line')).toBe('Prémio da linha · Jogo 1')
    expect(messagesFor('pt-BR').prizes.eyebrow(1, 'line')).toBe('Prêmio da quina · Rodada 1')
    expect(messagesFor('pt-BR').prizes.eyebrow(2, 'bingo')).toBe('Prêmio da cartela cheia · Rodada 2')
    expect(messagesFor('es').prizes.short(3, 'line')).toBe('Ronda 3 · Línea')
    expect(messagesFor('en').prizes.short(1, 'bingo')).toBe('Game 1 · Full house')
  })
})

describe('English ordinals', () => {
  it('uses st, nd, rd and th, with the teens as th', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 90].map(ordinal)).toEqual([
      '1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '23rd', '90th',
    ])
  })
})
