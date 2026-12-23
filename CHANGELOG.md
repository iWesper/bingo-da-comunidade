# Changelog

Everything that changes in Bingo da Comunidade, written for the people who run it.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html): see [what each number means](CONTRIBUTING.md#what-the-version-number-means).

## [Unreleased]

## [1.2.0] - 2026-12-23

### Added

- A link to the game shared in a message or on social media shows a preview, with a picture of the game.
- The whole game can be run with a mouse or by touch: **Tirar** and **Painel** are now at the top right on every computer, and the *Pausa* screen has the board and **Anular último**. The board has a **Fechar** button.

### Changed

- Both 3D scenes are redrawn. In **Globo**, turned brass posts, a wooden board with real grain and glossy balls that show themselves rolling. In **Castanhas**, a glazed clay roaster with soot, chestnuts that look like chestnuts, and a fire with embers, sparks and steam all around it.
- The 3D is much lighter on the laptop: between numbers **Globo** draws nothing at all and **Castanhas** does about a tenth of the work, which leaves an old laptop far more to spare.
- The game now lives at **[bingo.luiscosta.dev](https://bingo.luiscosta.dev/)**. A setup saved in the browser stays with the address it was made on: to bring one across, use **Guardar num ficheiro** on the old address and **Abrir um ficheiro** on the new one.
- The name in the credit line links to the site of the person who made the game, in a new tab, so the game keeps running.

### Fixed

- In the **Globo** theme, the balls in the cage no longer pass through each other, at rest or while it turns.
- In the **Globo** theme, the last ball rolls into the rack and settles upright, instead of turning upright with a jump as it lands.
- The empty slot in the rack (or the film strip) stays in place while the last number travels to it, instead of disappearing until it lands.
- The roaster's handle and the bottom of the fire are no longer cut off in **Castanhas**.
- The small buttons at the top right are easier to read, and the dark corners of the picture no longer dim them.
- On the start card, the subtitle no longer runs into the title above it.
- The start card no longer ignores clicks once in a while after closing **Personalizar**.
- On a slow laptop, the 3D scene no longer blinks out for a moment when it lowers its resolution to keep up.

## [1.1.0] - 2026-12-11

### Added

- **Bingo formats**: 90 balls (as before), 75 balls with every number called by its column letter (B, I, N, G, O), or a custom range from 1 to anything between 10 and 99. The board, the card check and every message follow the format.
- Prizes can be marked for the **line** or the **full card**, so a game can have both.
- **Personalizar**, to set it up without code: a panel beside the stage, which shows every change as it's made. The event, the theme, the cards, the language and the prizes (with photos from the computer or phone, in any order, dragged or moved with the keyboard). Changes are kept as you go, with no Save; deleting a prize, **Repor o exemplo** and opening a file can be undone. A setup can be saved to a file, photos included, to open on another computer or share with another community. The start card plays straight away, and points to Personalizar until it's been opened once.
- **Testar som e imagem** in Personalizar plays a sound and shows the whole stage, to check the projector and speakers before people arrive.
- **Começar jogo** goes full screen, so there's no key to remember on the night. A prize left without a name opens Personalizar on it instead.
- **Personalizar** is on the pause screen too. Mid-game the title, theme and prizes change at once; new cards start a new game, and are asked about first.
- **Themes**, picked in the setup or with `theme` in `src/config.ts`. **Globo** 🎱, a brass wire bingo cage that turns and drops a ball in a dish, is the new default and fits any party: the number shows on a big bingo ball of the same colour, and the last five sit in a wooden rack. **Castanhas** 🌰 is still there for the Magusto. Each theme brings its own scene, sounds, backdrop and example title and prizes; your own title and prizes stay as you wrote them when you switch.
- **Four languages**: Português (Portugal), English, Português (Brasil) and Español, the last two in beta. The game follows the browser's language, and `language` in `src/config.ts` fixes one. Each language uses its own bingo words: *quina* and *cartela cheia* in Brazil, *línea* in Spanish, *full house* in English.

### Changed

- The game opens in the **Globo** theme. To keep the chestnut roaster, pick **Castanhas** in **Personalizar**, or set `theme: 'castanhas'` in `src/config.ts`.
- With nothing set, the title, subtitle and example prizes come from the theme, in the game's language.

### Fixed

- The card check says "O número já saiu." and "1 número saiu" instead of "Todos os 1 números já saíram." and "1 números saíram".
- Pressing <kbd>Esc</kbd> before any click no longer leaves the game thinking a panel is still open (which stopped the hotkeys) or the page without the start card.

## [1.0.0] - 2026-12-10

### Added

- A 90-ball bingo for the stage. Press Space and every number gets its own little reveal, then check cards together on the big screen.
- **Castanhas** 🌰, the first theme: a 3D clay chestnut roaster, a chestnut that jumps and cracks open, Polaroid numbers, a film strip of the previous draws and a scrapbook look.
- **Bingo check**: the 1–90 board goes up for the hall, and each number read from the card is marked as drawn or not yet.
- Prizes from `src/config.ts`, as text, with optional photos from `public/local/prizes/` that git never commits.
- **Works offline** after one visit with internet, and can be installed as an app. Updates wait for a click and never load mid-game. A browser that won't keep it offline is told so.
- The roaster rests while the start card, the pause screen or a dialog is up, so a laptop left waiting before the event isn't kept busy.
- Switches to a flat 2D roaster by itself on laptops that can't keep up, and **Modo leve** forces it.
- Sounds synthesised in code: rattle, pop, crack and bell, and an accordion fanfare for Bingo.
- Keyboard shortcuts for everything, and a touch layout for phones and tablets.
- The game is saved in the browser, so a reload mid-game is safe.
- Respects reduced motion.
- A credit line on the start screen, which `showCredit` turns off.
- The version number on the start screen.

[Unreleased]: https://github.com/iWesper/bingo-da-comunidade/compare/v1.2.0...HEAD
[1.2.0]: https://github.com/iWesper/bingo-da-comunidade/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/iWesper/bingo-da-comunidade/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/iWesper/bingo-da-comunidade/releases/tag/v1.0.0
