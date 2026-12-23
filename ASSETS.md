# Assets

Every image, sound, video, font file or 3D model committed to this repository is listed here, with where it came from and its licence.
CI checks this list (`pnpm check:assets`): a new file that isn't listed, a listed file that's gone, or anything committed under `public/local/` fails the build.

**Only add files you made yourself or that have an open licence that allows it.** TV logos, show music, brand names and product photos never go in the repository. Keep them in `public/local/`, which git ignores.

Fonts come from npm (`@fontsource/*`) under the SIL Open Font License and aren't committed, so they aren't listed.

| File | What it is | Source | Licence |
| --- | --- | --- | --- |
| `public/icon.svg` | App icon: a chestnut | Drawn in code for this project | MIT, same as the code |
| `public/apple-touch-icon.png` | Home-screen icon, 180 px | Rendered from `public/icon.svg` | MIT, same as the code |
| `public/pwa-192.png` | App icon, 192 px | Rendered from `public/icon.svg` | MIT, same as the code |
| `public/pwa-512.png` | App icon, 512 px | Rendered from `public/icon.svg` | MIT, same as the code |
| `public/pwa-maskable-512.png` | App icon for Android, maskable | Rendered from `public/icon.svg` | MIT, same as the code |
| `public/og.jpg` | Preview image for links shared on social media and messaging apps, 1200 × 630 | Screenshot of the game, captured from the game itself | MIT, same as the code |
| `docs/hero.jpg` | README title image | Screenshot of the game, captured from the game itself | MIT, same as the code |
| `docs/gameplay.gif` | README animation of two draws | Screen recording of the game itself | MIT, same as the code |
| `docs/screens/check.jpg` | README screenshot: the card check | Screenshot of the game, captured from the game itself | MIT, same as the code |
| `docs/screens/board.jpg` | README screenshot: the board | Screenshot of the game, captured from the game itself | MIT, same as the code |
| `docs/screens/intro.jpg` | README screenshot: the start card | Screenshot of the game, captured from the game itself | MIT, same as the code |
| `docs/screens/setup.jpg` | README screenshot: Personalizar beside the stage | Screenshot of the game, captured from the game itself | MIT, same as the code |
| `docs/screens/prizes.jpg` | README screenshot: the prize card | Screenshot of the game, captured from the game itself | MIT, same as the code |
| `docs/screens/phone.jpg` | README screenshot: the phone layout | Screenshot of the game, captured from the game itself | MIT, same as the code |
| `docs/screens/theme-globo.jpg` | README screenshot: the Globo theme | Screenshot of the game, captured from the game itself | MIT, same as the code |
| `docs/screens/theme-castanhas.jpg` | README screenshot: the Castanhas theme | Screenshot of the game, captured from the game itself | MIT, same as the code |
| `docs/sounds/rattle.wav` | Preview of the roaster rattle sound | Recorded from the game's own synthesiser (`src/sound/sfx.ts`) | MIT, same as the code |
| `docs/sounds/pop.wav` | Preview of the chestnut pop sound | Recorded from the game's own synthesiser (`src/sound/sfx.ts`) | MIT, same as the code |
| `docs/sounds/crack.wav` | Preview of the crack and bell sound | Recorded from the game's own synthesiser (`src/sound/sfx.ts`) | MIT, same as the code |
| `docs/sounds/crack-variations.wav` | Preview of the four crack variations sound | Recorded from the game's own synthesiser (`src/sound/sfx.ts`) | MIT, same as the code |
| `docs/sounds/fanfare.wav` | Preview of the Bingo fanfare sound | Recorded from the game's own synthesiser (`src/sound/sfx.ts`) | MIT, same as the code |
