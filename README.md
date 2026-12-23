<div align="center">

<img src="docs/hero.jpg" alt="Bingo da Comunidade in the Globo theme: a brass wire bingo cage on a wooden board, an orange ball in the brass dish, the same ball large with the number 78, and a wooden rack holding the five balls drawn before it" width="100%">

# Bingo da Comunidade 🎱

**A 90-ball bingo for your community's stage.**<br>
Press Space and every number gets its own little show. Then check the cards together, on the big screen.

<sub>*Um bingo para o palco da tua comunidade, com temas.*</sub>

<br>

[![Play now](https://img.shields.io/badge/%E2%96%B6%20%20Play%20now-bingo.luiscosta.dev-e8c27a?style=for-the-badge&labelColor=3b2014)](https://bingo.luiscosta.dev/)

[![CI](https://github.com/iWesper/bingo-da-comunidade/actions/workflows/ci.yml/badge.svg)](https://github.com/iWesper/bingo-da-comunidade/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/iWesper/bingo-da-comunidade?label=release&color=8a4b2a)](https://github.com/iWesper/bingo-da-comunidade/releases)
[![MIT License](https://img.shields.io/badge/license-MIT-8a4b2a)](LICENSE)

[Run it at your event](#run-it-at-your-event) · [Operating it](#operating-it) · [Make it yours](#make-it-yours) · [Themes](#themes) · [FAQ](#faq) · [🇵🇹 Como usar](#como-usar)

</div>

---

<div align="center">

<img src="docs/gameplay.gif" alt="Two draws in the Globo theme: the cage turns, a ball rolls into the dish and comes up large with its number, 76 then 42, and the first ball rolls into the rack" width="720">

<sub>Two draws in the Globo theme: the cage turns, a ball rolls into the dish, and the last ones wait in the rack.</sub>

</div>

## Why it exists

Bingo da Comunidade was made for the Magusto of **RH+ · Rumo ao Horizonte Positivo**, the youth group of Capela de São José, in 2026. A bingo is the one game every generation in the hall can play together, so this one is shared for any parish, youth group, school or community that wants theirs to feel like an event.

It comes with two themes ([see Themes](#themes)): **Globo** 🎱, the brass wire cage every parish hall knows, for any party at any time of year; and **Castanhas** 🌰, made for an autumn Magusto, with a clay roaster over the fire. Globo shows each number on a bingo ball; Castanhas develops it on a Polaroid, in a vintage scrapbook look.

<table>
<tr>
<td width="33%" valign="top">

### 🎱 Every number is a moment
The cage turns and a ball rolls into the dish, then the number shows on a big ball and the last few wait in a rack. In Castanhas the roaster shakes, a chestnut cracks open and the number develops on a Polaroid.

</td>
<td width="33%" valign="top">

### ✅ Check cards on the big screen
Type the numbers as they're read out and each one turns ✓ or ✕, with the whole 1–90 board up for the hall.

</td>
<td width="33%" valign="top">

### 📶 No wifi? No problem
Open it once with internet and it works fully offline afterwards, 3D and fonts included. It installs like an app.

</td>
</tr>
<tr>
<td valign="top">

### 💻 Runs on the old laptop
On a slow computer the 3D lowers its resolution, then switches to a flat 2D version of the theme by itself. Nobody notices mid-game.

</td>
<td valign="top">

### 📱 Call it from a phone
Held upright, it becomes a phone layout with big **Bingo? · Tirar número · Pausa** buttons.

</td>
<td valign="top">

### 🔒 Collects nothing
No accounts, no analytics, no requests to anyone. The game lives in that browser, and a reload is safe.

</td>
</tr>
</table>

<table>
<tr>
<td width="50%"><img src="docs/screens/check.jpg" alt="Bingo check: the 1–90 board with the drawn numbers circled; four numbers read from a card are ticked and one that hasn't come out yet is crossed out"></td>
<td width="50%"><img src="docs/screens/board.jpg" alt="The full 1–90 board, with the numbers drawn so far circled and the latest one highlighted"></td>
</tr>
<tr>
<td><b>Bingo?</b> The board goes up and each number read from the card is marked as drawn or not yet.</td>
<td><b>The board</b>, any time, with <kbd>V</kbd>.</td>
</tr>
<tr>
<td><img src="docs/screens/intro.jpg" alt="The start card: the event title, the keyboard shortcuts, and the Começar jogo, Personalizar and Ver prémios buttons"></td>
<td><img src="docs/screens/prizes.jpg" alt="The prize card for game 1, Cabaz surpresa, listing what is in the basket, over the dimmed start card"></td>
</tr>
<tr>
<td><b>The start card</b> teaches the shortcuts and says when it's ready to run offline.</td>
<td><b>Prizes</b>, shown before each game with <kbd>P</kbd>.</td>
</tr>
<tr>
<td colspan="2"><img src="docs/screens/setup.jpg" alt="Personalizar: a panel on the left with a prize's name, what's in it and a photo button; on the right, the stage showing that prize card as it is typed"></td>
</tr>
<tr>
<td colspan="2"><b>Personalizar</b> sits beside the stage, so every change shows as you make it. Nothing to save, and a deleted prize can be undone.</td>
</tr>
</table>

## Run it at your event

Pick whichever fits. None of them costs anything.

<details open>
<summary><b>A. Just play it</b> — nothing to install</summary>

<br>

Open **[bingo.luiscosta.dev](https://bingo.luiscosta.dev/)** on the laptop connected to the projector **while you still have internet**, and wait for *"Pronto para funcionar sem internet"* on the start card. From then on it runs offline on that laptop, even after a restart.

It opens ready to play, with an example. To make it yours, press **Personalizar** on the start card: a panel opens beside the stage, and every change shows on the stage as you make it. Set your event's title, the theme, your cards (90 balls, 75 balls or your own range), the language and your prizes, with photos straight from your computer or phone. There's nothing to save: changes are kept as you go, and a deleted prize can be brought back with **Desfazer**. **Testar som e imagem** plays a sound and shows the whole stage, to check the projector and speakers before people arrive.

The setup stays in that browser. **Guardar num ficheiro** saves it, photos included, so you can prepare at home and open it on the event's laptop, or send it to another community.

B and C are for a permanent link of your own, or for changing the game itself.

</details>

<details>
<summary><b>B. Your own copy online</b> — no install, about 10 minutes</summary>

<br>

1. Make a free [GitHub](https://github.com) account and press **Fork** at the top of this page.
2. In your fork, open [`src/config.ts`](src/config.ts), press the ✏️ pencil, and change the title, place and prizes. **Commit changes**.
3. Make a free [Vercel](https://vercel.com) account, choose **Add New → Project**, and import your fork. Leave every setting as it is and press **Deploy**.

You get your own link. Every time you edit `config.ts` on GitHub, the site updates by itself. Open it once before the event so it's ready offline.

</details>

<details>
<summary><b>C. On your laptop</b> — for prize photos you'd rather not put online</summary>

<br>

Install [Node.js 22](https://nodejs.org) and [pnpm](https://pnpm.io/installation), then:

```bash
git clone https://github.com/iWesper/bingo-da-comunidade.git
cd bingo-da-comunidade
pnpm install
pnpm build && pnpm preview   # the version you put on stage
```

Open the address it prints. `pnpm dev` is the same with live reload, for while you set things up. Want a fixed version for your event? Download it from [Releases](https://github.com/iWesper/bingo-da-comunidade/releases).

</details>

## Operating it

Start with **Começar jogo**: it goes full screen by itself. During a game:

| Key | What it does |
| --- | --- |
| <kbd>Space</kbd> | Draw a number. Press again to skip the animation. |
| <kbd>B</kbd> | Bingo? Opens the card check (same as the gold **Bingo?** button) |
| <kbd>V</kbd> | The 1–90 board |
| <kbd>P</kbd> | The prizes |
| <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>Z</kbd> | Undo the last number (asks first) |
| <kbd>M</kbd> | Sound on or off |
| <kbd>F</kbd> | Full screen |
| <kbd>?</kbd> / <kbd>H</kbd> | Show the shortcuts |
| <kbd>Esc</kbd> | Close or cancel |

Everything also has a button: **Tirar**, **Bingo?**, **Pausa**, **Painel**, **Prémios**, **Som** and **Atalhos** at the top right, and undo and full screen on the *Pausa* screen.

**The card check.** Type the card's numbers as they're read out (number, then <kbd>Enter</kbd>; <kbd>⌫</kbd> removes the last). **É Bingo!** starts the celebration. **Não é · continuar** (or <kbd>Esc</kbd>) goes back to the game.

**Pausa** (top right) opens the break screen: resume, the board, undo, new game, back to the start, full screen, sound and Modo leve.

<details>
<summary><b>Phones and tablets</b></summary>

<br>

<img src="docs/screens/phone.jpg" alt="The phone layout: the number 57 on a big yellow ball at the top, the bingo cage in the middle, the rack of earlier balls and three big buttons at the bottom" width="260" align="right">

Holding a phone or tablet upright gives it its own layout: the number on top, the theme's scene, the last few numbers, and a bottom bar with **Bingo? · Tirar número · Pausa**. No keyboard needed.

Touch screens in landscape keep the projector layout. Undo and the board are on the *Pausa* screen.

<br clear="right">

</details>

<details>
<summary><b>Sound</b></summary>

<br>

Off by default. Turn it on with <kbd>M</kbd>, the *♪ Som* chip (top right) or the checkbox on the *Pausa* screen. The choice is remembered.

Every sound is synthesised in code, with no audio files, and each theme has its own: in Globo, the cage's clatter and crank, a ball knocking out and rolling into the brass dish; in Castanhas, a rattle while the roaster shakes, a pop when the chestnut jumps and a crack as it opens. Both end with a bell as the number appears, and Bingo gets an accordion fanfare. Previews are in [`docs/sounds/`](docs/sounds).

</details>

<details>
<summary><b>3D, the 2D fallback, and rehearsal flags</b></summary>

<br>

Each theme's 3D scene is built in code with three.js and loaded on demand. On a slow laptop it first lowers its render resolution, and only if that isn't enough does it switch to the theme's flat 2D version. It also switches when WebGL is missing or the scene crashes. The switch is remembered: untick **Modo leve** on the *Pausa* screen to try 3D again. Reduced motion gets a still scene.

Add these to the address when rehearsing:

| Flag | What it does |
| --- | --- |
| `?fps` | Frame-rate meter, with the worst frame time, how many 3D frames were drawn in the last second and the current 3D resolution. Between numbers Globo draws none and Castanhas about 20. Try it on the laptop you'll use. |
| `?lite` | Force the 2D version of the theme |
| `?force3d` | Never switch to 2D |
| `?stopmotion` | The hand-made look: the scene at 12 fps, the number and the strip in 24 fps steps |
| `?slow=10` | Run the reveal 10× slower |

</details>

## Make it yours

Everything in this table can be set from **Personalizar** on the start card, with no code. `src/config.ts` sets the defaults for everyone who opens your copy.

| What | Where |
| --- | --- |
| The theme: Globo or Castanhas | `theme` in [`src/config.ts`](src/config.ts) |
| Title, place, handwritten subtitle, prizes. Leave them out and the theme's own words are used, in the game's language. | [`src/config.ts`](src/config.ts) |
| Your cards: 90 balls, 75 balls (called B, I, N, G, O) or a custom range from 1 to 10–99 | `format` and `customMax` in [`src/config.ts`](src/config.ts) |
| A prize for the line and another for the full card in the same game | `stage: 'line'` on the first prize, `stage: 'bingo'` on the next |
| The language: Português (Portugal), Português (Brasil), Español or English. By default it follows the browser. | `language` in [`src/config.ts`](src/config.ts). See [translations](docs/translations.md). |
| Prize photos, kept out of git | [`public/local/prizes/`](public/local/README.md) |
| The credit line on the start card | `showCredit` in [`src/config.ts`](src/config.ts). It'd be lovely if you kept it, but it's your stage. |

[`src/presets/magusto-2026.ts`](src/presets/magusto-2026.ts) is the setup from the game's first night, as a real-world example.

## Themes

A theme is what the stage shows while a number comes out: the scene, its sounds, and the example title and prizes until you write your own. Pick one in **Personalizar**, or set `theme` in [`src/config.ts`](src/config.ts). The game itself (cards, check, prizes, offline) is the same in every theme.

<table>
<tr>
<td width="50%" valign="top">
<img src="docs/screens/theme-globo.jpg" alt="The Globo theme: a brass wire bingo cage full of coloured balls on a wooden board, the ball that came out in a brass dish, the same ball large with its number, and a wooden rack for the last balls drawn">
<b>Globo</b> 🎱 · the default<br>
The wire cage turns and a ball rolls out into the dish. The number shows on a big ball of the same colour, and the last five sit in a wooden rack. Works for any party, any time of year.
</td>
<td width="50%" valign="top">
<img src="docs/screens/theme-castanhas.jpg" alt="The Castanhas theme: a clay chestnut roaster over a fire, a cracked chestnut beside it, and a number on a Polaroid">
<b>Castanhas</b> 🌰<br>
A clay roaster over the fire, a chestnut that jumps and cracks open, and the number on a Polaroid with a film strip of the last five. Made for the Magusto and autumn evenings.
</td>
</tr>
</table>

Every theme has a flat 2D version, so slow laptops and *Modo leve* still get the full theme. The 3D scene is a bonus on top, loaded only when the laptop can take it.

Want to make one (Christmas, a summer *arraial*, a parish feast…)? [CONTRIBUTING.md](CONTRIBUTING.md#building-a-theme) explains how, and a [theme proposal](https://github.com/iWesper/bingo-da-comunidade/issues/new?template=theme.yml) is a good place to start talking about it.

## FAQ

<details>
<summary><b>Does it really work without internet?</b></summary>

<br>

Yes, once it has been opened with internet on that same laptop and browser, and the start card says *"Pronto para funcionar sem internet"*. Every release is tested for this: CI loads the game, cuts the network, reloads and draws a number.

</details>

<details>
<summary><b>Will an update change the game in the middle of the night?</b></summary>

<br>

No. When a new version is available, the start and pause screens show *Atualizar agora*, and nothing changes until someone clicks it.

</details>

<details>
<summary><b>Where do my prize photos go?</b></summary>

<br>

Nowhere but the browser you set up in: the game is a static site and has no server to send them to. They're shrunk to a projector-friendly size and kept with the setup. A file saved with **Guardar num ficheiro** carries them inside, so only share it with people you'd show the photos to.

Use photos you have the right to use. On your own copy (option C) you can also put them in [`public/local/prizes/`](public/local/README.md), a folder git never commits.

</details>

<details>
<summary><b>Which version am I running?</b></summary>

<br>

It's under the credit on the start card. [CHANGELOG.md](CHANGELOG.md) says what changed in each one.

</details>

## Roadmap

- [x] **v1**: the Castanhas theme, card check, offline, 2D fallback, phone layout
- [x] Themes you can pick in the setup: Globo and Castanhas
- [ ] A Christmas theme
- [x] A setup screen in the browser: title, cards, language and prizes with photos, saved to a file to share
- [ ] Illustrated prize cards, drawn in the theme's style
- [ ] A redrawn 2D roaster for the Castanhas theme

Ideas are welcome in [issues](https://github.com/iWesper/bingo-da-comunidade/issues/new/choose).

## Contributing

Bug reports, ideas, themes and pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md): it has a map of the code, how the checks work, and how versions and releases are made. Design notes behind the game and its themes are in [docs/DESIGN.md](docs/DESIGN.md). Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md).

This is a volunteer project, so replies may take a few days. For anything that isn't a public issue, write to [hello@luiscosta.dev](mailto:hello@luiscosta.dev).

## Credits

Created by **[Luís Costa](https://luiscosta.dev)** ([@iWesper](https://github.com/iWesper)), for **RH+ · Rumo ao Horizonte Positivo** and every community that wants to use it.

### Uma nota do Luís

Olá, sou o Luís e faço parte do grupo de jovens RH+, da Capela de S. José, em Gondomar. Criei esta e outras atividades para uso nas nossas pequenas festas da comunidade, e como tiveram bastante sucesso, decidi partilhá-las como projetos open source, de modo a permitir que sejam reutilizadas ou até completamente alteradas para servir os objetivos de cada comunidade.

> _"Let all that you do be done in love."_<br>
> — 1 Corinthians 16:14

🌿

Fonts: Lilita One, Special Elite, Cormorant SC and Homemade Apple (via [Fontsource](https://fontsource.org), open licences), bundled. 3D by [three.js](https://threejs.org) and [React Three Fiber](https://r3f.docs.pmnd.rs). Every image and sound in the repository is listed in [ASSETS.md](ASSETS.md).

Released under the [MIT License](LICENSE).

---

## Como usar

O **Bingo da Comunidade** é um bingo de 90 números para projetar no palco. Foi criado pelo **[Luís Costa](https://luiscosta.dev)** para o grupo de jovens **RH+ · Rumo ao Horizonte Positivo** (Capela de São José) e estreou no nosso Magusto. Está aqui para qualquer paróquia, grupo ou comunidade usar nas suas festas.

### Três formas de o usar

1. **Abrir e jogar:** abre **[bingo.luiscosta.dev](https://bingo.luiscosta.dev/)** no computador que vai ligar ao projetor, **com internet**, e espera por *"Pronto para funcionar sem internet"*. A partir daí funciona sem rede nesse computador. Abre pronto a jogar, com um exemplo. Para o tornares teu, carrega em **Personalizar**: o título, o tema, os cartões, a língua e os prémios (com fotos do computador ou do telemóvel).
2. **A tua cópia online, sem instalar nada:** faz *Fork* deste repositório no GitHub, edita o título e os prémios em [`src/config.ts`](src/config.ts) diretamente no site (o lápis ✏️) e importa o teu *fork* no [Vercel](https://vercel.com). Ficas com o teu próprio link.
3. **No teu computador:** instala o [Node.js 22](https://nodejs.org) e o [pnpm](https://pnpm.io), e na pasta do projeto corre `pnpm install` e `pnpm build && pnpm preview`. É a opção para usar fotografias dos prémios que não queres pôr online.

### Preparar a tua festa

- **Sem mexer em código:** no ecrã inicial, carrega em **Personalizar**. Abre-se um painel ao lado do palco, e cada mudança aparece logo no palco. Tudo o que está abaixo muda-se aí, e fica guardado nesse navegador à medida que mudas, sem botão de guardar. **Guardar num ficheiro** leva a preparação (com as fotos) para outro computador ou para outra comunidade. **Testar som e imagem** toca um som e mostra o palco inteiro, para confirmares o projetor e as colunas antes de a sala encher.
- **Tema:** **Globo** (o globo de arame com as bolas, para qualquer festa) ou **Castanhas** (o assador ao lume, para o Magusto). É o `theme` em [`src/config.ts`](src/config.ts). Enquanto não escreveres os teus, o título e os prémios de exemplo vêm do tema.
- **Título, local e prémios:** em [`src/config.ts`](src/config.ts), se tiveres a tua cópia. O primeiro prémio é o do jogo 1, e assim por diante.
- **Os teus cartões:** 90 bolas, 75 bolas (chamadas por coluna: B, I, N, G, O) ou de 1 até um número à tua escolha, entre 10 e 99. É o `format` (e o `customMax`) em [`src/config.ts`](src/config.ts).
- **Linha e bingo no mesmo jogo:** põe `stage: 'line'` no prémio da linha e `stage: 'bingo'` no prémio seguinte.
- **Língua:** o jogo segue a língua do navegador. Para fixar uma, usa `language` em [`src/config.ts`](src/config.ts): `'pt-PT'`, `'pt-BR'`, `'es'` ou `'en'`.
- **Fotografias dos prémios:** escolhe-as em **Personalizar**, a partir do computador ou do telemóvel. Na tua cópia, também podem ir para [`public/local/prizes/`](public/local/README.md), uma pasta que o git nunca envia.

### Durante o jogo

<kbd>Espaço</kbd> tira um número, <kbd>B</kbd> abre a verificação do cartão, <kbd>V</kbd> mostra o painel, <kbd>P</kbd> os prémios, <kbd>Ctrl</kbd>+<kbd>Z</kbd> anula o último número. Num telemóvel ou tablet há botões no fundo do ecrã. Se a página recarregar, o jogo continua de onde estava. A versão aparece no cartão inicial.

Dúvidas ou ideias? Abre um [*issue*](https://github.com/iWesper/bingo-da-comunidade/issues/new/choose) ou escreve para [hello@luiscosta.dev](mailto:hello@luiscosta.dev): respondemos quando pudermos. Queres ajudar? Lê o [CONTRIBUTING.md](CONTRIBUTING.md#em-português).
