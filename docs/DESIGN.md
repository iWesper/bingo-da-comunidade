# Design notes

How the bingo behaves, and why each theme looks the way it does. Useful if you're changing the game, or building a new theme and want to know which parts are deliberate.

## The setting

One laptop runs the game, mirrored to a projector in a hall. One volunteer operates it, usually from the keyboard. There is no server and no accounts.

## What it has to get right

- **Fast and readable.** Press Space and the number is readable within about 3 seconds. Pressing Space again skips the reveal. The current number takes about a third of the screen height so it reads from 15–20 m away, on 16:9 and 4:3 projectors.
- **Fair.** Numbers are drawn with `crypto.getRandomValues`, uniformly from the ones left. No duplicates.
- **Nothing lost.** A refresh or a closed tab mid-game loses nothing: the game and the setup are kept in `localStorage`.
- **Works without wifi.** After the first visit the whole app is cached (PWA), 3D and fonts included.
- **Never stutters on stage.** The 3D is drawn only when something moves. On a slow laptop the 3D lowers its resolution, then falls back to the theme's flat 2D scene. Reduced motion gets a still scene.
- **Hard to misclick.** Bingo, new game and undo each go through a confirmation or a panel. Focus starts on the safe choice.

## The game

- The app draws the numbers; there's no physical cage. **90 balls** by default, **75 balls** called by column (B, I, N, G, O), or a custom range from 1 to anything between 10 and 99. The board, the card check and every message follow the format.
- A game is played to the **full card**. A prize can also be set for the **line**, so a game can have both.
- One window, mirrored. Start, pause, new game and reset are buttons. **Keyboard shortcuts only work during a game**, so a stray key on the start card does nothing.
- Shortcuts: Space draw/skip · B bingo check · V board · P prizes · Ctrl/⌘+Z undo (confirm) · M sound · F full screen · ?/H shortcut list · Esc close.
- **Bingo flow:** the gold **Bingo?** button (or B) opens the check panel: the board, plus optional card entry that marks each number ✓ or ✕. *É Bingo!* starts the celebration. The panel itself is the misclick guard.
- **Personalizar** sets up the event without touching code: the title, the theme, the cards, the language and the prizes, with photos. It opens beside the stage and the stage is the preview, so every change shows as it's made. Changes are kept as you go, with no Save, and the risky ones (deleting a prize, **Repor o exemplo**, opening a file) can be undone. A setup saves to a file, photos included. `src/config.ts` holds the same options, as defaults.
- **Held upright on a phone**, it becomes a phone layout with three big buttons: **Bingo? · Tirar número · Pausa**.

## Themes

A theme is a scene and its words; the rules, the panels and the reveal's timing are shared. Each theme brings (see `src/themes/types.ts`):

- a **2D scene**, which must work on its own, because slow laptops only ever see this one;
- an optional **3D scene**, lazy-loaded, that holds a still frame with reduced motion;
- its **sounds**, its **backdrop** (the room the game is played in) and its **words** in every language, including an example title and prizes.

Paper, ink and gold stay the same in every theme. Two ship with the game.

### Globo 🎱, the default

- **A parish hall in the evening:** green walls fading into the dark, a lamp over the table. Picked to fit any party, at any time of year.
- **The cage** is a brass wire ball (rings through the axle and rings around it) between two turned brass posts on a wooden board, turned by a crank, with a brass dish on the right. The wood's grain, varnish and the cage's shadow are painted once, when the scene loads. The balls inside don't turn with the cage: they're carried up the front wall as it turns and tumble back through the middle. They're kept apart every frame, so they roll over each other instead of through (`src/themes/globo/heap.ts`), and the blank disc on each one shows it rolling.
- **The number** shows on a big bingo ball in the drawn ball's colour, and the last five sit in a **wooden rack**.

**The reveal:**

1. **0–1.2 s:** the crank is wound one and a bit turns: the cage picks up speed, slows down and rocks a little as it stops. Each draw gets its own plan from a seed, so no two look identical, but the variation is small: same gesture, slightly different hands (`src/themes/globo/plan.ts`).
2. **1.2–1.8 s:** a ball drops out of the bottom of the cage, arcs over and lands in the dish, then turns its blank face up to the audience.
3. **1.92–2.48 s:** the number tag flies from the ball in the dish to the big ball, and the number comes into focus.

### Castanhas 🌰, for the Magusto

- **Vintage scrapbook:** cream paper, burgundy-brown ink, kraft, gold stars, tape, a film strip, a Polaroid, ticket-stub buttons and film grain. A table by the fire, with firelight low on the left.
- **Layout:** the roaster and the film strip (the previous five numbers, filling from the left) on the left; the Polaroid takes the full height on the right. Only the number gets a frame; the roaster sits unframed on the page.
- **The roaster** is a procedural 3D clay *assador de castanhas*. It follows the traditional shape (holes only in the bottom, over the embers, and a hollow side handle) but with a wide open mouth, so the heap of chestnuts reads from the back of the hall. Claymation look: hand-thrown clay with a dripped glaze and soot, on a warm film curve. The chestnut's path is scripted, not physics.
- **The fire** is the one thing that moves between numbers. It's a ring of flame around the pan, a bed of embers, sparks and steam, drawn about 20 times a second. The pan and chestnuts don't move then, so they're drawn once and kept as a picture until the next toss.

**The reveal:**

1. The previous Polaroid travels into the film strip (`ReelGhost`).
2. **0–1.2 s:** the pan is tossed: an anticipation dip, two or three tosses with the chestnuts following a beat late, then a gathering dip. Each toss is seeded per draw so no two look the same (`src/themes/castanhas/toss.ts`).
3. **1.2–1.8 s:** a chestnut jumps, stretching along its arc.
4. **1.8 s:** it lands squashed and cracks open.
5. **1.92–2.48 s:** the Polaroid launches out of the chestnut and arcs into its slot, with stretch, squash and follow-through, then develops.

### In both

- The timings above are shared (`src/game/useReveal.ts`). The number is always flat 2D, never part of the 3D scene, so it stays sharp on any projector.
- It runs at 60 fps. `?stopmotion` gives a hand-made look instead: the scene on twos (12 fps), paper objects on ones (24 fps).
- **No outside assets.** Every shape, texture and sound is generated in code.
- For rehearsal: `?lite` forces the 2D scene, `?force3d` turns off the slow-laptop guard, and `?slow=10` stretches the reveal ten times, to look at it frame by frame.

## Type and words

- **Type:** Lilita One (display and numbers), Special Elite (typewriter), Cormorant SC (serif caps), Homemade Apple (handwriting). 6 and 9 are underlined.
- **Four languages:** Português (Portugal), the reference, plus English, Português (Brasil) and Español. Each uses its own bingo words. See [translations.md](translations.md).

## Sound

Web Audio, synthesised in code, **off by default** with a mute toggle. Each theme picks its own rattle, pop and landing.

## Stack

Vite, React, TypeScript, Tailwind v4 and Motion. React Three Fiber for 3D, with its own small materials (`src/stage/surface.ts`): the light is baked into a texture, and glows and shadows are sprites, so there are no lights or full-screen passes to pay for on every frame. vite-plugin-pwa for offline. Fonts self-hosted with Fontsource.

## Not planned

A backend or accounts. A second operator window isn't built, but the game state doesn't depend on the view, so it could be added.
