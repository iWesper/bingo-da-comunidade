# Design notes: the Castanhas theme

How the bingo behaves and why it looks the way it does. Useful if you're changing the game, or building a new theme and want to know which parts are deliberate.

## The setting

One laptop runs the game, mirrored to a projector in a hall. One volunteer operates it, usually from the keyboard. There is no server and no accounts.

## What it has to get right

- **Fast and readable.** Press Space and the number is readable within about 3 seconds. Pressing Space again skips the reveal. The current number takes about a third of the screen height so it reads from 15–20 m away, on 16:9 and 4:3 projectors.
- **Fair.** Numbers are drawn with `crypto.getRandomValues`, uniformly from the ones left. No duplicates.
- **Nothing lost.** A refresh or a closed tab mid-game loses nothing: the state is kept in `localStorage`.
- **Works without wifi.** After the first visit the whole app is cached (PWA), 3D and fonts included.
- **Never stutters on stage.** On a slow laptop the 3D lowers its resolution, then falls back to a flat 2D roaster. Reduced motion gets a still scene.
- **Hard to misclick.** Bingo, new game and undo each go through a confirmation or a panel. Focus starts on the safe choice.

## The game

- The app draws the numbers; there's no physical cage. 90 balls, **Bingo only** (no *Linha*), a few games per night.
- One window, mirrored. Start, pause, new game and reset are buttons. **Keyboard shortcuts only work during a game**, so a stray key on the start card does nothing.
- Shortcuts: Space draw/skip · B bingo check · V board · Ctrl/⌘+Z undo (confirm) · M sound · F full screen · ?/H shortcut list · Esc close.
- The title, place and prizes come from `src/config.ts`.
- **Bingo flow:** the gold **Bingo?** button (or B) opens the check panel: the 1–90 board, plus optional card entry that marks each number ✓ or ✕. *É Bingo!* starts the celebration. The panel itself is the misclick guard.

## The look

- **Vintage scrapbook:** cream paper, burgundy-brown ink, kraft, gold stars, tape, a film strip, a Polaroid, ticket-stub buttons and film grain.
- **Layout:** the roaster and the film strip (the previous five numbers, filling from the left) on the left; the Polaroid takes the full height on the right. Only the number gets a frame; the roaster sits unframed on the page.
- **The roaster** is a procedural 3D clay *assador de castanhas*, built in React Three Fiber. It follows the traditional shape (holes only in the bottom, over the embers, and a hollow side handle) but with a wide open mouth, so the heap of chestnuts reads from the back of the hall. Claymation look with a film grade: grain, sepia, vignette, flicker. The chestnut's path is scripted, not physics. The number is flat 2D and never part of the 3D scene.
- **No outside assets.** Every shape, texture and sound is generated in code.
- **Type:** Lilita One (display and numbers), Special Elite (typewriter), Cormorant SC (serif caps), Homemade Apple (handwriting). 6 and 9 are underlined.
- **Copy** is in European Portuguese.

## The reveal, in about 3 seconds

1. The previous Polaroid travels into the film strip (`ReelGhost`).
2. **0–1.2 s:** the pan is tossed: an anticipation dip, two or three tosses with the chestnuts following a beat late, then a gathering dip. Each toss is seeded per draw so no two look the same (`src/themes/castanhas/toss.ts`).
3. **1.2–1.8 s:** a chestnut jumps, stretching along its arc.
4. **1.8 s:** it lands squashed and cracks open.
5. **1.92–2.48 s:** the Polaroid launches out of the chestnut and arcs into its slot, with stretch, squash and follow-through, then develops.

It runs at 60 fps. `?stopmotion` gives the hand-made look instead: the scene on twos (12 fps), paper objects on ones (24 fps). See `src/game/useReveal.ts`, `src/ui/Polaroid.tsx` and `src/ui/ReelGhost.tsx`.

## Sound

Web Audio, synthesised in code, **off by default** with a mute toggle.

## Stack

Vite, React, TypeScript, Tailwind v4 and Motion. React Three Fiber and postprocessing for 3D. vite-plugin-pwa for offline. Fonts self-hosted with Fontsource.

## Not planned

A backend, accounts, or *Linha*. A second operator window isn't built, but the game state doesn't depend on the view, so it could be added.
