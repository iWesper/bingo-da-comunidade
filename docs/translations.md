# Translations

The game speaks four languages. It picks one from the browser (Brazilian Portuguese for `pt-BR`, European Portuguese for any other `pt`, Spanish for any `es`, English for any `en`, and English for everything else), and `language` in [`src/config.ts`](../src/config.ts) or a saved setup overrides it.

| Language | File | Status |
|---|---|---|
| Português (Portugal) | [`src/i18n/pt-PT.ts`](../src/i18n/pt-PT.ts) | Reference: every other file copies its shape |
| English | [`src/i18n/en.ts`](../src/i18n/en.ts) | Complete |
| Português (Brasil) | [`src/i18n/pt-BR.ts`](../src/i18n/pt-BR.ts) | Beta: waiting for a native review |
| Español | [`src/i18n/es.ts`](../src/i18n/es.ts) | Beta: waiting for a native review |

Only the game's own words are translated. The organiser's texts (title, place, prizes) show exactly as written.

Each theme also has a few words of its own, in every language, in `src/themes/<theme>/text.ts`: its name in the setup, its example title, subtitle and prizes, and the lines that mention its scene.

## Bingo words

A bingo hall has its own vocabulary, and it changes from country to country. These are the words each file uses. If something here sounds wrong where you play, that's exactly the feedback we need.

| Concept | pt-PT | pt-BR | es | en |
|---|---|---|---|---|
| One game of the evening | jogo | rodada | ronda | game |
| The player's card | cartão | cartela | cartón | card |
| A complete row on the card | linha | quina | línea | line |
| The whole card complete | bingo | cartela cheia | bingo | full house |
| Taking the next number out | tirar | sortear | sacar | draw |
| A number came out | saiu | saiu | salió | drawn |
| The grid of every number | painel | painel | tablero | board |
| Checking a winning card | verificar | conferir | comprobar | check |

Style per language:

- **pt-PT** uses *tu* ("Escreve um número"), as at a parish event among friends.
- **pt-BR** uses *você* forms ("Digite um número"), *tela cheia* and *prêmio*.
- **es** is neutral Spanish, understood in Spain and Latin America alike: *tú*, never *vosotros*; *equipo* instead of *ordenador* or *computadora*; *presiona* for keys.
- **en** follows UK bingo, where 90 balls are common: *full house* for the whole card.

The keyboard shortcuts (Space, B, V, P, M, F) stay the same in every language, so a guide written in one language works in all of them.

## Adding a language

1. Copy `src/i18n/en.ts` to a new file, e.g. `src/i18n/it.ts`, and translate every line. TypeScript fails the build if one is missing.
2. Add it to `LANGUAGES` and `MESSAGES` in [`src/i18n/languages.ts`](../src/i18n/languages.ts), marked `beta: true`, and teach `detectLanguage` its code.
3. Add its column to the table above.
4. Open a pull request. A language loses its *beta* mark once a native speaker has played a game in it and is happy with how it reads.
