# Contributing to Bingo da Comunidade

Thanks for wanting to help! This is a volunteer project, made for a parish youth group and looked after in spare time.
Everything here is written so you can find your way without waiting for an answer.

> 🇵🇹 **Em português:** há um resumo [no fim desta página](#em-português).

**Contents:** [Ways to help](#ways-to-help) · [Setup](#setup) · [Project map](#project-map) · [Making a change](#making-a-change) · [Adding an option](#adding-an-option) · [Building a theme](#building-a-theme) · [Checks](#checks) · [Pull requests](#pull-requests) · [Versions and releases](#versions-and-releases) · [Em português](#em-português)

## Ways to help

- **Ran it at your event?** Tell us how it went in an issue. Photos of the stage (with permission) are the best motivation there is.
- **Found a bug?** Open a [bug report](https://github.com/iWesper/bingo-da-comunidade/issues/new?template=bug.yml).
- **Have an idea?** Open a [feature request](https://github.com/iWesper/bingo-da-comunidade/issues/new?template=feature.yml) before writing code, so we can agree on the shape first. Small fixes (typos, obvious bugs) can go straight to a pull request.
- **Want your own version?** You don't need permission. Fork it and make it yours: that's what the [MIT License](LICENSE) is for. A credit back is appreciated, not required.

Replies may take a few days. Not every idea will be merged, and that's not a judgement of the idea: the game has to stay simple enough to run on a Saturday night with no rehearsal.

By taking part you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

## Setup

You need **Node.js 22** (see `.nvmrc`) and **pnpm** (the exact version is pinned in `package.json`; `corepack enable` picks it up).

```bash
git clone https://github.com/iWesper/bingo-da-comunidade.git
cd bingo-da-comunidade
pnpm install
pnpm dev          # http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `pnpm dev` | Runs the game with hot reload. |
| `pnpm check` | Everything CI runs except the browser tests: lint, types, unit tests, asset guard, build. Run it before pushing. |
| `pnpm test` | Unit tests (Vitest). |
| `pnpm test:e2e` | Builds, then plays the game in a real browser (Playwright). The first time, run `pnpm exec playwright install chromium`. |
| `pnpm lint` / `pnpm typecheck` | ESLint / TypeScript on their own. |
| `pnpm build && pnpm preview` | The production build, served like it will be on stage. |

## Project map

| Path | What lives there |
| --- | --- |
| `src/game/` | The game itself: draws, undo, saved state, offline status, the reveal timeline. `game.ts` is a pure reducer, unit-tested. |
| `src/themes/` | **Themes:** one folder each (`globo/`, `castanhas/`) with its 2D scene, optional 3D scene, sounds and words. `catalog.ts` lists them. |
| `src/stage/` | What every theme's scene sits on: the 3D canvas (when to draw, lowering the resolution, falling back to 2D), the materials, glows and shadows, textures painted in code, and the reveal timeline. |
| `src/ui/` | Board, card check, prizes, dialogs, buttons, and how the number is shown: on a Polaroid with a film strip (`Polaroid`, `FilmStrip`, `ReelGhost`), or as a bingo ball with a rack (`BallFace`) when the theme asks for it. |
| `src/sound/` | Synthesised sounds (no audio files). |
| `src/config.ts`, `src/presets/` | The default event setup: title, place, prizes. |
| `src/settings/` | The settings the game reads: the defaults from `config.ts` with a setup saved in the browser on top, and the setup file format. |
| `src/setup/` | Personalizar: the panel beside the stage, its pages, prize photos, undo, and saving or opening a setup file. |
| `src/i18n/` | Every on-screen word, one file per language (`pt-PT.ts` is the reference). Components never hold text of their own. |
| `public/local/` | Your own prize photos. Ignored by git. |
| `e2e/` | Browser tests (Playwright), including the offline and accessibility checks. |
| `scripts/` | Asset guard and release helpers. |
| `docs/DESIGN.md` | Design notes: how the game behaves and why each theme looks the way it does. |

## Making a change

1. **Branch from `main`** with a short descriptive name: `fix/wheel-tie`, `feat/italian`, `docs/setup-windows`.
2. **Keep the stage in mind.** This runs projected in a hall, operated by one volunteer, often on an old laptop.
   - Text must read from the back of the room. Test at 1280×720 and on a phone held upright.
   - Everything works **from the keyboard alone**, and every key has an on-screen button too.
   - Anything that moves respects **`prefers-reduced-motion`**. Test it (Chrome DevTools → Rendering → Emulate CSS media feature).
   - Use semantic HTML: real `<button>`s, headings, labels, `aria-live` for things the screen announces.
   - No new network requests at runtime. No analytics, no CDNs, no external fonts: it must work offline and collect nothing.
3. **Text.** On-screen text lives in [`src/i18n/`](src/i18n/), never inside a component. Add a new line to every language file (TypeScript will remind you). Keep it short, warm and readable from the back of a hall. Translations and the bingo words each language uses are in [docs/translations.md](docs/translations.md).
4. **Assets.** Every image, sound, font or 3D model you commit must be **yours or openly licensed**, and listed in [ASSETS.md](ASSETS.md) with its source and licence. CI fails otherwise.
   **Never commit** TV logos, show music, brand names, product photos or anything you found on the web. Those belong in `public/local/`, which git ignores.
5. **Tests.** Game rules get unit tests next to the code (`*.test.ts`). A change to what happens on screen gets an end-to-end test in `e2e/` when it's practical.
6. **Changelog.** If someone running the game would notice your change, add one line under `## [Unreleased]` in [CHANGELOG.md](CHANGELOG.md), in the right group (`Added`, `Changed`, `Fixed`, `Removed`). Write it for an organiser, not a developer: *"The wheel now breaks ties with an extra spin"*, not *"refactor spin()"*.

### Adding an option

The game is run by one volunteer, often minutes before the event. Every option is one more
thing they have to read, so options are added carefully:

1. **A preset first.** If a choice can be made for people (the 90-ball card, the browser's
   language, the theme's own title), make it, and let them change it.
2. **Only options a real community needs.** Say in the issue who needs it and for what event.
   "Someone might want…" isn't enough; "our parish plays 75-ball" is.
3. **Plain words, one place.** It goes in Personalizar in the organiser's words (not
   ours), with a short hint, and in `src/config.ts` with the same name.
4. **Nothing breaks.** An existing `config.ts` or saved setup file must keep working without
   it: give it a default, and read old files without it.

If it fails one of these, a fork is the better home for it, and that's fine: it's what the
licence is for.

### Building a theme

A theme is a folder in [`src/themes/`](src/themes/). `globo/` is the one to copy: it's small and
has every part. A theme gives the game four things, typed in [`src/themes/types.ts`](src/themes/types.ts):

1. **A 2D scene** (required): a React component, usually an SVG with CSS animation. It's what
   slow laptops, *Modo leve*, reduced motion and the setup's preview show, so it has to be good
   on its own. It plays the same stages as the 3D: `idle`, `shake`, `pop`, `land`, `done`.
2. **A 3D scene** (optional): a React Three Fiber scene inside the shared `Canvas3D`, loaded
   lazily so three.js never slows the first load. Leave it out and the theme is 2D everywhere.
   It's drawn only while a number comes out; if something keeps moving between numbers, like a
   fire, ask for a low rate with `idleFps`. Use the materials in `src/stage/surface.ts` and the
   glows and shadows in `src/stage/effects.ts` rather than lights and full-screen effects, which
   cost the most on an old laptop. `?fps` shows how much is being drawn.
3. **Sounds**: `rattle`, `pop` and `land`, synthesised in code with the helpers in
   [`src/sound/sfx.ts`](src/sound/sfx.ts). No audio files.
4. **Words**, in every language: the theme's name and one-line description for the setup,
   the example title, subtitle and prizes, and the few lines that mention the scene.

Then:

- Add its id to `ThemeId` and `THEME_IDS` in [`src/themes/catalog.ts`](src/themes/catalog.ts), and the theme
  to `THEMES` in [`src/themes/index.ts`](src/themes/index.ts).
- Give it a backdrop palette under `[data-theme='your-id']` in [`src/index.css`](src/index.css).
- The number shows on a Polaroid with a film strip of the last five, or, if the theme sets `ball`, on a bingo ball
  with a rack of the last five. `ball` gives each draw's ball colour, so it matches the one your scene let out.
- Same rules as anywhere else: reduced motion gets a still scene, nothing is fetched from the
  internet, and every asset is yours and listed in [ASSETS.md](ASSETS.md).
- `pnpm dev`, then `?lite` and `?force3d` on the address show the 2D and the 3D.

Not sure where to start? Open a **Theme proposal** issue with a sketch or a few words first.

### Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/) when you can: `feat: …`, `fix: …`, `docs: …`, `test: …`, `chore: …`.
It isn't enforced, because pull requests are squash-merged and the **PR title** becomes the commit on `main`. So it's the PR title that matters.

## Checks

Every pull request runs [CI](.github/workflows/ci.yml). Nothing is merged unless all of it is green:

| Check | Why it's there |
| --- | --- |
| Install with `--frozen-lockfile` | The lockfile matches `package.json`, so everyone gets the same dependencies. |
| Lint, type-check | Catches mistakes before anyone plays. |
| Unit tests | The game rules stay right (who wins, ties, undo, saved games). |
| Asset guard | No image, sound or font slips in without a known source and licence. This is what keeps the repo safe to share. |
| Build | The production build works. |
| End-to-end tests | A real browser plays the game on desktop, with reduced motion and on a phone, and fails on any console error. |
| Accessibility | [axe-core](https://github.com/dequelabs/axe-core) checks every setup step, the start card, the stage and the pause screen in each theme against WCAG 2.2 AA (`e2e/a11y.spec.ts`). It doesn't replace trying it with a keyboard and a screen reader. |

If the end-to-end job fails, open the run, download the **playwright-report** artifact and open `index.html`: it has a trace, screenshot and video of what went wrong.
Vercel also deploys a **preview** of every pull request, so you can try the change on a phone before it's merged.

## Pull requests

- One change per pull request. Small PRs get reviewed sooner.
- Fill in the template: what changed, why, and how you tested it. Screenshots or a short video for anything visual.
- Link the issue it closes (`Closes #12`).
- Be patient and kind. Reviews happen in spare time.

## Versions and releases

### What the version number means

Releases follow [Semantic Versioning](https://semver.org): **MAJOR.MINOR.PATCH**. For this game it means:

| Bump | When | Example |
| --- | --- | --- |
| **MAJOR** (2.0.0) | Someone's existing setup needs changes after updating | a field in `src/config.ts` renamed or removed, photos in `public/local/` that stop being found, or a saved game that can no longer be resumed |
| **MINOR** (1.1.0) | Something new, and existing setups keep working untouched | a new theme, a new option in `config.ts`, a new keyboard shortcut, a translation |
| **PATCH** (1.0.1) | Fixes and polish, nothing new to learn | a bug fix, a clearer word, faster loading, dependency updates |

The version is shown on the title screen, so an organiser can always tell which one they're running.

### Where versions live

- **`CHANGELOG.md`** lists what changed in each version, in plain language ([Keep a Changelog](https://keepachangelog.com) format).
- **Git tags** (`v1.2.0`) and **[GitHub Releases](https://github.com/iWesper/bingo-da-comunidade/releases)** mark each version. Download a release if you want a fixed version for your event.
- **`main`** is always the latest, and it's what the [live site](https://bingo.luiscosta.dev/) runs. It deploys on every merge, so `main` must always be playable.

### Making a release (maintainers)

Two steps: a pull request, then a button.

**1. Prepare it in a pull request**

```bash
git switch main && git pull
git switch -c release/v1.2.0
pnpm release:prepare 1.2.0
git commit -am "chore(release): v1.2.0"
git push -u origin release/v1.2.0
```

`release:prepare` checks that the version is newer than the last one, sets it in `package.json`, and moves everything under *Unreleased* in the changelog into a dated `1.2.0` section.
Read the notes in the PR: they're what organisers will see. Merge once CI is green.

**2. Press the Release button**

On GitHub: **Actions → Release → Run workflow**, with *Use workflow from* set to `main`.

The [release workflow](.github/workflows/release.yml) then:
1. refuses to run from any branch other than `main`;
2. runs the full CI again on exactly that commit;
3. checks that `package.json` and `CHANGELOG.md` agree on the version, and that it hasn't been released yet;
4. creates the tag `v1.2.0` and a GitHub Release whose notes are that version's changelog section.

If any step fails, nothing is tagged or published. Fix it in a PR and press the button again.

---

## Em português

Obrigado por quereres ajudar! É um projeto voluntário, mantido nos tempos livres.

- **Usaste no teu evento?** Conta-nos como correu num *issue*.
- **Encontraste um erro?** Abre um [relatório de erro](https://github.com/iWesper/bingo-da-comunidade/issues/new?template=bug.yml).
- **Tens uma ideia?** Abre um [pedido de funcionalidade](https://github.com/iWesper/bingo-da-comunidade/issues/new?template=feature.yml) antes de escrever código.
- **Queres a tua versão?** Faz um *fork* e muda o que quiseres. A licença MIT permite-o.

**Para programar:** Node.js 22 e pnpm. `pnpm install`, `pnpm dev` para jogar, `pnpm check` antes de enviar.

**Regras de ouro:**
- tem de se ler ao fundo do salão e funcionar só com o teclado;
- respeita `prefers-reduced-motion`;
- **nunca** coloques logótipos de TV, músicas de programas ou fotografias de marcas no repositório: isso vai para `public/local/`;
- cada imagem, som ou letra nova entra no [ASSETS.md](ASSETS.md) com a origem e a licença;
- se a alteração se nota em palco, acrescenta uma linha em *Unreleased* no [CHANGELOG.md](CHANGELOG.md).

**Opções novas:** primeiro uma predefinição sensata; depois, só opções de que uma comunidade real precisa (diz qual e para que evento). Uma configuração antiga tem de continuar a funcionar.

**Temas:** cada tema é uma pasta em `src/themes/`, com uma versão 2D (obrigatória), uma 3D (opcional), os sons e as palavras em cada língua. O `globo/` é o melhor exemplo para copiar.

**Versões:** MAJOR quando quem já usa tem de mudar a sua configuração, MINOR quando há algo novo e tudo continua a funcionar, PATCH para correções. A versão aparece no ecrã inicial.

Ao participar, aceitas o [Código de Conduta](CODE_OF_CONDUCT.md).
