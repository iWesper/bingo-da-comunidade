import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { formatMax } from '../game/format'
import { browserLanguages, detectLanguage, messagesFor, type Language } from '../i18n/languages'
import { numberPrizes } from '../settings/prizes'
import { useSettings } from '../settings/context'
import { parseSetup, resolveSettings, setupFileName, toSetupFile } from '../settings/settings'
import { themeText } from '../themes/catalog'
import { ConfirmDialog, type ConfirmSpec } from '../ui/ConfirmDialog'
import { applyChange, checkDraft, fromDraft, toDraft, type Draft, type PrizeDraft } from './draft'
import { focusRing, SetupButton } from './fields'
import { EventSection, FormatSection, LanguageField, PrizeForm, PrizeList, ThemeSection } from './sections'

const FEEDBACK = 'hello@luiscosta.dev'
const GUIDE = 'https://github.com/iWesper/bingo-da-comunidade'
/** How long "Desfazer" stays up after a delete, a reset or an opened file. */
const UNDO_MS = 8000

export type Pane = 'home' | 'event' | 'theme' | 'format' | 'prizes' | 'prize' | 'file'

/** What the stage behind the panel shows while it's open. */
export type PanelPreview =
  | { view: 'card'; focus?: 'place' | 'title' | 'subtitle' | 'credit' }
  | { view: 'scene' }
  | { view: 'board' }
  | { view: 'prize'; index: number }

interface PanelProps {
  /** A game is under way: changing the cards would start a new one. */
  gameOn: boolean
  /** Opens straight on this prize (by index) with its missing name marked. */
  fixPrize: number | null
  /** The panel is hidden for a moment: the stage is being tested or peeked at. */
  hidden: boolean
  onPreview: (preview: PanelPreview) => void
  onClose: () => void
  onTest: () => void
  onPeek: () => void
}

const maxOf = (d: Pick<Draft, 'format' | 'customMaxText'>, fallback: number) => {
  const typed = Number(d.customMaxText)
  return formatMax(d.format, Number.isFinite(typed) && typed > 0 ? typed : fallback)
}

/**
 * Personalizar: a panel beside the stage, which shows every change as it's made.
 * Changes are kept as they happen; there's no Save. Deleting a prize, going back
 * to the example and opening a file can be undone for a few seconds.
 * Read up close, so it's sized in rem, not in screen heights like the stage.
 */
export function Panel({ gameOn, fixPrize, hidden, onPreview, onClose, onTest, onPeek }: PanelProps) {
  const { settings, save, storageFull } = useSettings()
  const browser = useMemo(() => detectLanguage(browserLanguages()), [])
  const [draft, setDraft] = useState<Draft>(() => toDraft(settings))
  const latest = useRef(draft)
  latest.current = draft
  // The cards in play: a draft whose cards differ only takes effect once confirmed, mid-game.
  const playing = useRef({ format: settings.format, customMax: settings.customMax })
  playing.current = { format: settings.format, customMax: settings.customMax }

  const [pane, setPane] = useState<Pane>(fixPrize !== null ? 'prize' : 'home')
  const [prizeKey, setPrizeKey] = useState<number | null>(fixPrize !== null ? (draft.prizes[fixPrize]?.key ?? null) : null)
  const [helpOpen, setHelpOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [toast, setToast] = useState<{ text: string; undo: Draft | null } | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<ConfirmSpec | null>(null)

  const language: Language = draft.language ?? browser
  const t = useMemo(() => messagesFor(language), [language])
  const s = t.setup

  /** What gets kept: a custom range still being typed keeps the last good one, and mid-game the cards stay. */
  const keep = useCallback(
    (d: Draft, cardsToo: boolean) => {
      const last = playing.current
      let out = d
      if (checkDraft(d, 'format').customMax) out = { ...out, customMaxText: String(last.customMax) }
      if (!cardsToo) out = { ...out, format: last.format, customMaxText: String(last.customMax) }
      save(fromDraft(out, browser))
    },
    [save, browser],
  )

  const cardsChange = (d: Draft) => maxOf(d, playing.current.customMax) !== formatMax(playing.current.format, playing.current.customMax)

  /** Every edit goes through here: it shows on the stage and is kept at once. */
  const commit = (next: Draft) => {
    latest.current = next
    setDraft(next)
    keep(next, !gameOn)
  }

  /** Mid-game, new cards start a new game: asked once the choice is made (a click, or leaving the field). */
  const settleCards = (then?: () => void) => {
    const d = latest.current
    if (!gameOn || checkDraft(d, 'format').customMax || !cardsChange(d)) {
      then?.()
      return
    }
    const ct = messagesFor(d.language ?? browser).setup.format.newGame
    setConfirm({
      title: ct.title,
      body: ct.body,
      confirmLabel: ct.confirm,
      onConfirm: () => {
        keep(latest.current, true)
        then?.()
      },
      onCancel: () => {
        const back = { ...latest.current, format: playing.current.format, customMaxText: String(playing.current.customMax) }
        latest.current = back
        setDraft(back)
        then?.()
      },
    })
  }

  const change = (patch: Partial<Draft>) => {
    // A theme or language change carries the theme's own words along (see draft.ts).
    const next = applyChange(latest.current, patch, browser)
    commit(next)
    if ('format' in patch) requestAnimationFrame(() => settleCards())
  }

  // --- undo ---------------------------------------------------------------------------------
  const toastTimer = useRef(0)
  const showToast = (text: string, undo: Draft | null) => {
    clearTimeout(toastTimer.current)
    setToast({ text, undo })
    toastTimer.current = window.setTimeout(() => setToast(null), UNDO_MS)
  }
  useEffect(() => () => clearTimeout(toastTimer.current), [])
  const undo = () => {
    if (!toast?.undo) return
    const back = toast.undo
    setToast(null)
    latest.current = back
    setDraft(back)
    keep(back, true)
    // the prize that came back, or the page that was left, is no longer gone
    if (pane === 'prize' && !back.prizes.some((p) => p.key === prizeKey)) setPane('prizes')
  }

  // --- panes and focus ------------------------------------------------------------------------
  const heading = useRef<HTMLHeadingElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const returnTo = useRef<string | null>(null)
  const go = (next: Pane, key?: number) => {
    if (pane === 'format') settleCards()
    returnTo.current = next === 'home' ? `[data-row="${pane === 'prize' ? 'prizes' : pane}"]` : next === 'prizes' && pane === 'prize' ? `[data-open="${prizeKey}"]` : null
    if (key !== undefined) setPrizeKey(key)
    setPane(next)
    setHelpOpen(false)
    setFileError(null)
  }
  const firstPane = useRef(true)
  useLayoutEffect(() => {
    body.current?.scrollTo({ top: 0 })
    if (firstPane.current) {
      firstPane.current = false
      // Opened to fix a prize: straight to its name. Otherwise the panel's heading.
      if (fixPrize !== null) document.getElementById(`prize-name-${prizeKey}`)?.focus()
      else heading.current?.focus()
      return
    }
    const back = returnTo.current && body.current?.querySelector<HTMLElement>(returnTo.current)
    if (back) back.focus()
    else heading.current?.focus()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pane])

  const prizeIndex = draft.prizes.findIndex((p) => p.key === prizeKey)
  const prize: PrizeDraft | undefined = draft.prizes[prizeIndex]
  useEffect(() => {
    if (pane === 'prize' && !prize) setPane('prizes')
  }, [pane, prize])

  // What the stage shows for this page.
  const [focusField, setFocusField] = useState<'place' | 'title' | 'subtitle' | 'credit' | undefined>()
  useEffect(() => {
    if (pane === 'theme') onPreview({ view: 'scene' })
    else if (pane === 'format') onPreview({ view: 'board' })
    else if (pane === 'prize') onPreview({ view: 'prize', index: Math.max(0, prizeIndex) })
    else if (pane === 'prizes') onPreview(draft.prizes.length ? { view: 'prize', index: 0 } : { view: 'card' })
    else onPreview({ view: 'card', focus: pane === 'event' ? focusField : undefined })
  }, [pane, prizeIndex, draft.prizes.length, focusField, onPreview])

  // --- scroll shadows: a hint that there's more above or below ---------------------------------
  const [more, setMore] = useState({ above: false, below: false })
  useEffect(() => {
    const el = body.current
    if (!el) return
    const measure = () => setMore({ above: el.scrollTop > 2, below: el.scrollTop + el.clientHeight < el.scrollHeight - 2 })
    measure()
    el.addEventListener('scroll', measure, { passive: true })
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    for (const child of Array.from(el.children)) ro.observe(child)
    return () => {
      el.removeEventListener('scroll', measure)
      ro.disconnect()
    }
  }, [pane, hidden])

  // --- Esc: the help first, then the panel ---------------------------------------------------
  const helpButton = useRef<HTMLButtonElement>(null)
  const done = () => settleCards(onClose)
  const onEscape = useRef<() => void>(() => {})
  onEscape.current = () => {
    if (helpOpen) {
      setHelpOpen(false)
      helpButton.current?.focus()
    } else done()
  }
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || hidden || document.querySelector('dialog[open]')) return
      e.preventDefault()
      onEscape.current()
    }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  }, [hidden])

  // --- file ----------------------------------------------------------------------------------
  const fileInput = useRef<HTMLInputElement>(null)
  const exportFile = () => {
    const d = latest.current
    const blob = new Blob([JSON.stringify(toSetupFile(fromDraft(d, browser)), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = setupFileName(d.title)
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }
  const openFile = async (file: File | undefined) => {
    if (!file) return
    if (fileInput.current) fileInput.current.value = ''
    let parsed: ReturnType<typeof parseSetup>
    try {
      parsed = parseSetup(JSON.parse(await file.text()))
    } catch {
      parsed = { ok: false, error: 'not-a-setup' }
    }
    if (!parsed.ok) {
      setFileError(parsed.error === 'newer-version' ? s.file.newer : s.file.notASetup)
      return
    }
    setFileError(null)
    const before = latest.current
    const opened = toDraft(resolveSettings(parsed.settings))
    latest.current = opened
    setDraft(opened)
    keep(opened, !gameOn)
    showToast(messagesFor(opened.language ?? browser).setup.file.opened, before)
    requestAnimationFrame(() => settleCards())
  }

  const reset = () => {
    const before = latest.current
    const example = toDraft(resolveSettings(null))
    latest.current = example
    setDraft(example)
    keep(example, !gameOn)
    showToast(messagesFor(example.language ?? browser).setup.resetDone, before)
    requestAnimationFrame(() => settleCards())
  }

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(FEEDBACK)
      setCopied(true)
    } catch {
      // No clipboard (an old browser, or not allowed): the address is there to select by hand.
      const range = document.createRange()
      const node = document.getElementById('help-address')
      if (node) {
        range.selectNodeContents(node)
        getSelection()?.removeAllRanges()
        getSelection()?.addRange(range)
      }
    }
  }

  // --- pages ---------------------------------------------------------------------------------
  const setPrizes = (prizes: PrizeDraft[]) => change({ prizes })
  const unnamed = draft.prizes.filter((p) => !p.title.trim()).length
  const words = themeText(draft.theme, language)
  const summaries: Record<'event' | 'theme' | 'format' | 'prizes' | 'file', string> = {
    event: s.summaries.event([draft.place.trim(), draft.title.trim()].filter(Boolean)),
    theme: words.name,
    format: s.format.name(draft.format, maxOf(draft, playing.current.customMax)),
    prizes: s.prizes.count(draft.prizes.length),
    file: s.summaries.file,
  }
  const titles: Record<Pane, string> = {
    home: s.title,
    event: s.event.title,
    theme: s.theme.title,
    format: s.format.title,
    prizes: s.prizes.title,
    prize: prize ? numberPrizes(draft.prizes).map((p) => t.prizes.eyebrow(p.game, p.stage))[prizeIndex] : s.prizes.title,
    file: s.file.title,
  }

  const rows: { id: Exclude<Pane, 'home' | 'prize'>; note?: string }[] = [
    { id: 'event' },
    { id: 'theme' },
    { id: 'format' },
    { id: 'prizes', note: unnamed ? s.incomplete(unnamed) : undefined },
    { id: 'file' },
  ]

  let page: ReactNode
  if (pane === 'home') {
    page = (
      <div className="flex flex-col gap-5">
        <LanguageField t={t} language={language} change={change} />
        <ul className="flex flex-col gap-2">
          {rows.map(({ id, note }) => (
            <li key={id}>
              <button
                type="button"
                data-row={id}
                onClick={() => go(id)}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-md border-2 border-ink/20 bg-[#f6ecd6] px-4 py-3 text-left hover:border-ink/45 ${focusRing}`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-xl leading-tight text-ink">{titles[id]}</span>
                  <span className="block truncate font-sans text-sm text-ink-soft">{summaries[id]}</span>
                  {note && <span className="mt-0.5 block font-sans text-sm font-semibold text-[#8a1f16]">{note}</span>}
                </span>
                <span aria-hidden className="font-type text-2xl text-ink-soft">
                  ›
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="flex flex-col items-start gap-1.5 border-t-2 border-dashed border-ink/20 pt-4">
          <SetupButton data-test onClick={onTest} aria-describedby="test-hint">
            <Icon name="speaker" /> {s.test}
          </SetupButton>
          <p id="test-hint" className="font-sans text-sm text-ink-soft">
            {s.testHint}
          </p>
        </div>
        <div className="flex flex-col items-start gap-1.5">
          <SetupButton tone="quiet" className="text-[#8a1f16]" onClick={reset}>
            {s.reset}
          </SetupButton>
          <p className="font-sans text-sm text-ink-soft">{s.autosave}</p>
        </div>
      </div>
    )
  } else if (pane === 'event') {
    page = (
      <div
        onFocus={(e) => setFocusField((e.target as HTMLElement).dataset.preview as typeof focusField)}
        onBlur={() => setFocusField(undefined)}
      >
        <EventSection t={t} draft={draft} errors={{}} change={change} />
      </div>
    )
  } else if (pane === 'theme') {
    page = <ThemeSection t={t} draft={draft} errors={{}} change={change} language={language} />
  } else if (pane === 'format') {
    const errors = checkDraft(draft, 'format')
    page = (
      <div onBlur={(e) => (e.target as HTMLElement).dataset.errorField === 'customMax' && settleCards()}>
        <FormatSection t={t} draft={draft} errors={errors} change={change} />
      </div>
    )
  } else if (pane === 'prizes') {
    page = <PrizeList t={t} prizes={draft.prizes} setPrizes={setPrizes} open={(key) => go('prize', key)} />
  } else if (pane === 'prize' && prize) {
    page = (
      <PrizeForm
        key={prize.key}
        t={t}
        prize={prize}
        showError={fixPrize !== null && draft.prizes[fixPrize]?.key === prize.key}
        onChange={(patch) => setPrizes(draft.prizes.map((p) => (p.key === prize.key ? { ...p, ...patch } : p)))}
        onRemove={() => {
          const before = latest.current
          setPrizes(before.prizes.filter((p) => p.key !== prize.key))
          showToast(s.prizes.removed(prize.title.trim() || s.prizes.noName), before)
          go('prizes')
        }}
      />
    )
  } else if (pane === 'file') {
    page = (
      <div className="flex flex-col gap-4">
        <p className="font-sans text-base text-ink-soft">{s.file.intro}</p>
        <div>
          <SetupButton onClick={exportFile}>{s.file.export}</SetupButton>
        </div>
        <div className="flex flex-col items-start gap-1.5 border-t-2 border-dashed border-ink/20 pt-4">
          <input
            ref={fileInput}
            type="file"
            accept=".json,application/json"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            data-setup-file
            onChange={(e) => openFile(e.target.files?.[0])}
          />
          <SetupButton onClick={() => fileInput.current?.click()}>{s.file.import}</SetupButton>
          <p className="font-sans text-sm text-ink-soft">{s.file.importHint}</p>
        </div>
        <p role="alert" className={fileError ? 'font-sans text-base font-semibold text-[#a3261b]' : 'sr-only'}>
          {fileError}
        </p>
      </div>
    )
  }

  const back: Pane | null = pane === 'home' ? null : pane === 'prize' ? 'prizes' : 'home'

  return (
    <section
      aria-labelledby="panel-title"
      lang={t.lang}
      data-panel
      hidden={hidden}
      // Light form controls (radios, selects, spinners) on the paper, whatever the page uses.
      style={{ colorScheme: 'light' }}
      className="setup panel paper fixed inset-y-0 left-0 z-30 flex w-[var(--pw)] flex-col rounded-none shadow-2xl"
    >
      <header className="flex items-center gap-2 border-b-2 border-ink/15 px-4 py-3">
        {back && (
          <button
            type="button"
            onClick={() => go(back)}
            aria-label={`${s.back}: ${titles[back]}`}
            className={`-ml-1 grid size-9 shrink-0 cursor-pointer place-items-center rounded-md text-2xl text-ink hover:bg-ink/10 ${focusRing}`}
          >
            <span aria-hidden>‹</span>
          </button>
        )}
        <h2 id="panel-title" ref={heading} tabIndex={-1} className="min-w-0 flex-1 truncate font-display text-2xl leading-tight text-ink outline-none">
          {titles[pane]}
        </h2>
        <button
          type="button"
          onClick={onPeek}
          className={`grid size-9 shrink-0 cursor-pointer place-items-center rounded-md text-ink hover:bg-ink/10 md:hidden ${focusRing}`}
        >
          <Icon name="eye" />
          <span className="sr-only">{s.viewStage}</span>
        </button>
        <div className="relative">
          <SetupButton ref={helpButton} tone="quiet" aria-expanded={helpOpen} aria-controls="panel-help" onClick={() => setHelpOpen(!helpOpen)}>
            {s.help.open}
          </SetupButton>
          {helpOpen && (
            <div
              id="panel-help"
              role="group"
              aria-labelledby="help-title"
              className="absolute top-full right-0 z-10 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-md border-2 border-ink/30 bg-[#fbf5e6] p-4 shadow-xl motion-safe:animate-[fade-in_0.15s_ease-out]"
            >
              <p id="help-title" className="font-display text-xl text-ink">
                {s.help.title}
              </p>
              <p className="mt-1 font-sans text-sm text-ink-soft">{s.help.text}</p>
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                <span id="help-address" className="font-sans text-base font-semibold break-all text-ink select-all">
                  {FEEDBACK}
                </span>
                <SetupButton className="px-3 py-1.5" onClick={copyAddress}>
                  {s.help.copy}
                </SetupButton>
              </p>
              <p role="status" className="min-h-5 font-sans text-sm text-[#2f5d24]">
                {copied ? s.help.copied : ''}
              </p>
              <a
                href={`${GUIDE}${language.startsWith('pt') ? '#como-usar' : '#run-it-at-your-event'}`}
                target="_blank"
                rel="noreferrer"
                className={`mt-1 inline-block font-type text-base text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink ${focusRing}`}
              >
                {s.help.guide} ↗
              </a>
            </div>
          )}
        </div>
        <SetupButton tone="ink" className="px-4 py-2" onClick={done}>
          {s.done}
        </SetupButton>
      </header>

      {gameOn && (
        <p className="border-b-2 border-ink/15 bg-gold/25 px-4 py-2 font-sans text-sm text-ink">{s.gameOn}</p>
      )}
      {storageFull && (
        <p role="alert" className="border-b-2 border-ink/15 bg-[#a3261b]/15 px-4 py-2 font-sans text-sm font-semibold text-[#8a1f16]">
          {s.storageFull}
        </p>
      )}

      <div className="relative min-h-0 flex-1">
        <div ref={body} className="h-full overflow-y-auto overscroll-contain px-4 py-5">
          {page}
        </div>
        <span
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-ink/20 to-transparent transition-opacity ${more.above ? 'opacity-100' : 'opacity-0'}`}
        />
        <span
          aria-hidden
          data-more-below={more.below || undefined}
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-ink/25 to-transparent transition-opacity ${more.below ? 'opacity-100' : 'opacity-0'}`}
        />
      </div>

      <div role="status" className="pointer-events-none absolute inset-x-4 bottom-4 flex justify-center">
        {toast && (
          <p className="pointer-events-auto flex items-center gap-4 rounded-md bg-ink px-4 py-2.5 font-sans text-base text-paper shadow-xl">
            <span>{toast.text}</span>
            {toast.undo && (
              <button
                type="button"
                onClick={undo}
                className="cursor-pointer font-type text-base text-gold underline underline-offset-4 outline-paper focus-visible:outline-2"
              >
                {s.undo}
              </button>
            )}
          </p>
        )}
      </div>

      <ConfirmDialog spec={confirm} onClose={() => setConfirm(null)} />
    </section>
  )
}

function Icon({ name, className = 'size-5' }: { name: 'eye' | 'speaker' | 'sliders'; className?: string }) {
  const paths = {
    eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
    speaker: 'M4 9h4l5-4v14l-5-4H4z M16.5 8.5a5 5 0 0 1 0 7 M19 6a8.5 8.5 0 0 1 0 12',
    sliders: 'M4 7h9 M17 7h3 M4 17h3 M11 17h9 M15 5v4 M9 15v4',
  }
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={`inline-block shrink-0 align-[-0.2em] ${className}`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}

export { Icon as PanelIcon }
