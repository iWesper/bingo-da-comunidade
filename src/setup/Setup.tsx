import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { formatMax } from '../game/format'
import { browserLanguages, detectLanguage, LANGUAGES, messagesFor, type Language } from '../i18n/languages'
import { themeText } from '../themes/catalog'
import { useSettings } from '../settings/context'
import { parseSetup, resolveSettings, setupFileName, toSetupFile } from '../settings/settings'
import { ConfirmDialog, type ConfirmSpec } from '../ui/ConfirmDialog'
import { applyChange, checkDraft, fromDraft, toDraft, type Draft, type DraftErrors, type Section } from './draft'
import { focusRing, SetupButton } from './fields'
import { EventSection, FormatSection, PrizesSection, ThemeSection } from './sections'

export type SetupMode = 'guided' | 'edit'

/** How the setup screen was left. */
export type SetupExit = 'saved' | 'skipped' | 'cancelled' | 'reset'

type Step = Section | 'done'

const HELP = 'mailto:hello@luiscosta.dev?subject=Bingo%20da%20Comunidade'

/**
 * Where an organiser prepares the bingo without touching code. The first time,
 * it guides them through a few steps (or lets them skip straight to playing);
 * later it shows every option on one page. Read up close, so it's sized in rem
 * and never shown during a game.
 */
export function Setup({ mode, onExit: leave }: { mode: SetupMode; onExit: (how: SetupExit) => void }) {
  const { settings, saved, save } = useSettings()
  const [draft, setDraft] = useState<Draft>(() => toDraft(settings))
  const [errors, setErrors] = useState<DraftErrors>({})
  const [status, setStatus] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null)
  const [confirm, setConfirm] = useState<ConfirmSpec | null>(null)
  const sections: Section[] = ['event', 'theme', 'format', 'prizes']
  const steps: Step[] = mode === 'guided' ? [...sections, 'done'] : sections
  const [step, setStep] = useState<Step>('event')

  // The setup speaks the language being chosen, before it's saved.
  const browser = useMemo(() => detectLanguage(browserLanguages()), [])
  const language = draft.language ?? browser
  const t = useMemo(() => messagesFor(language), [language])
  const s = t.setup

  const dialog = useRef<HTMLDialogElement>(null)
  const leaving = useRef(false)
  // Close the modal before the start card comes back, so its button can take focus.
  const onExit = (how: SetupExit) => {
    leaving.current = true
    dialog.current?.close()
    leave(how)
  }
  const heading = useRef<HTMLHeadingElement>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const d = dialog.current
    if (d && !d.open) d.showModal()
    heading.current?.focus()
  }, [])
  // A new step starts at its heading, for keyboard and screen-reader users alike.
  const firstStep = useRef(true)
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false
      return
    }
    heading.current?.focus()
    dialog.current?.scrollTo({ top: 0 })
  }, [step])

  const change = (patch: Partial<Draft>) => {
    const next = applyChange(draft, patch, browser)
    setDraft(next)
    setStatus(null)
    // A field marked wrong stops being marked as soon as it's fixed; nothing new gets marked yet.
    if (Object.keys(errors).length) {
      const still = checkDraft(next)
      setErrors(Object.fromEntries(Object.keys(errors).filter((k) => still[k]).map((k) => [k, errors[k]])))
    }
  }

  /** Checks the given section (or all), shows what's wrong and moves focus to the first problem. */
  const check = (only?: Section) => {
    const found = checkDraft(draft, only)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) requestAnimationFrame(() => dialog.current?.querySelector<HTMLElement>(`[data-error-field="${first}"]`)?.focus())
    return !first
  }

  const finish = () => {
    if (!check()) return
    if (!save(fromDraft(draft, browser))) {
      setStatus({ tone: 'error', text: s.storageFull })
      return
    }
    onExit('saved')
  }

  const exportFile = () => {
    if (!check()) return
    const blob = new Blob([JSON.stringify(toSetupFile(fromDraft(draft, browser)), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = setupFileName(draft.title)
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }

  const importFile = async (file: File | undefined) => {
    if (!file) return
    if (fileInput.current) fileInput.current.value = ''
    let parsed: ReturnType<typeof parseSetup>
    try {
      parsed = parseSetup(JSON.parse(await file.text()))
    } catch {
      parsed = { ok: false, error: 'not-a-setup' }
    }
    if (!parsed.ok) {
      setStatus({ tone: 'error', text: parsed.error === 'newer-version' ? s.file.newer : s.file.notASetup })
      return
    }
    setDraft(toDraft(resolveSettings(parsed.settings)))
    setErrors({})
    setStatus({ tone: 'ok', text: messagesFor(parsed.settings.language ?? language).setup.file.opened })
    if (mode === 'guided') setStep('done')
  }

  const askReset = () =>
    setConfirm({
      title: s.reset.title,
      body: s.reset.body,
      confirmLabel: s.reset.confirm,
      onConfirm: () => {
        save(null)
        onExit('reset')
      },
    })

  const index = steps.indexOf(step)
  const go = (by: number) => {
    if (by > 0 && step !== 'done' && !check(step)) return
    setStatus(null)
    setStep(steps[index + by])
  }

  const sectionTitle: Record<Step, string> = {
    event: s.event.title,
    theme: s.theme.title,
    format: s.format.title,
    prizes: s.prizes.title,
    done: s.done.title,
  }
  const sectionBody: Record<Section, ReactNode> = {
    event: <EventSection t={t} draft={draft} errors={errors} change={change} language={language} />,
    theme: <ThemeSection t={t} draft={draft} errors={errors} change={change} language={language} />,
    format: <FormatSection t={t} draft={draft} errors={errors} change={change} />,
    prizes: <PrizesSection t={t} draft={draft} errors={errors} change={change} />,
  }

  const fileButtons = (
    <>
      <input
        ref={fileInput}
        type="file"
        accept=".json,application/json"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        data-setup-file
        onChange={(e) => importFile(e.target.files?.[0])}
      />
      <SetupButton onClick={() => fileInput.current?.click()}>{s.file.import}</SetupButton>
    </>
  )

  const statusLine = (
    <p role={status?.tone === 'error' ? 'alert' : 'status'} className={status ? 'font-sans text-base font-semibold' : 'sr-only'}>
      <span className={status?.tone === 'error' ? 'text-[#a3261b]' : 'text-[#2f5d24]'}>{status?.text}</span>
    </p>
  )

  return (
    <dialog
      ref={dialog}
      lang={t.lang}
      aria-labelledby="setup-title"
      onCancel={(e) => {
        e.preventDefault()
        if (confirm) return
        if (mode === 'edit') onExit('cancelled')
      }}
      // Before any click or key press, the browser can close the dialog on Esc without a
      // cancel event. Editing, that's a cancel; the guide opens again, as Esc doesn't skip it.
      onClose={() => {
        if (leaving.current) return
        if (mode === 'edit') leave('cancelled')
        else dialog.current?.showModal()
      }}
      // Light form controls (radios, selects, spinners) on the paper, whatever the page uses.
      style={{ colorScheme: 'light' }}
      className="setup m-0 h-dvh w-full overflow-y-auto overscroll-contain bg-transparent px-4 py-6 sm:py-10"
    >
      <div className="paper mx-auto flex w-full max-w-3xl flex-col gap-6 rounded-sm px-5 py-6 sm:px-10 sm:py-8">
        <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div>
            <h1 id="setup-title" className="font-display text-4xl leading-none text-ink sm:text-5xl">
              {s.title}
            </h1>
            <p className="mt-2 font-sans text-base text-ink-soft">{mode === 'guided' ? s.welcome : s.editIntro}</p>
          </div>
          <a href={HELP} className={`rounded font-type text-base text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink ${focusRing}`}>
            {s.help}
          </a>
        </header>

        {mode === 'guided' && (
          <nav aria-label={s.steps}>
            <ol className="flex flex-wrap gap-x-5 gap-y-1 font-type text-sm text-ink-soft">
              {steps.map((id, i) => (
                <li key={id} aria-current={id === step ? 'step' : undefined} className={id === step ? 'font-bold text-ink' : i < index ? 'text-ink-soft' : 'opacity-60'}>
                  <span aria-hidden>{i + 1}. </span>
                  {sectionTitle[id]}
                </li>
              ))}
            </ol>
          </nav>
        )}

        {mode === 'guided' ? (
          <section aria-labelledby="setup-step" className="flex flex-col gap-5">
            <div>
              <p className="font-type text-sm tracking-[0.15em] text-ink-soft uppercase">{s.stepOf(index + 1, steps.length)}</p>
              <h2 id="setup-step" ref={heading} tabIndex={-1} className="font-display text-3xl text-ink outline-none">
                {sectionTitle[step]}
              </h2>
            </div>
            {step === 'done' ? (
              <Summary draft={draft} t={t} language={language} />
            ) : (
              sectionBody[step]
            )}
            {step === 'event' && (
              <div className="flex flex-wrap items-center gap-3 border-t-2 border-dashed border-ink/20 pt-4">
                <p className="font-sans text-base text-ink-soft">{s.file.importHint}</p>
                {fileButtons}
              </div>
            )}
            {statusLine}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink/15 pt-5">
              <div className="flex flex-wrap items-center gap-3">
                {index > 0 && <SetupButton onClick={() => go(-1)}>‹ {s.back}</SetupButton>}
                {index === 0 && (
                  <SetupButton tone="quiet" onClick={() => onExit('skipped')} aria-describedby="play-now-hint">
                    {s.playNow}
                  </SetupButton>
                )}
                {index === 0 && (
                  <span id="play-now-hint" className="font-sans text-sm text-ink-soft">
                    {s.playNowHint}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {step === 'done' && <SetupButton onClick={exportFile}>{s.file.export}</SetupButton>}
                {step === 'done' ? (
                  <SetupButton tone="ink" className="px-6 text-lg" onClick={finish}>
                    {s.done.try}
                  </SetupButton>
                ) : (
                  <SetupButton tone="ink" className="px-6 text-lg" onClick={() => go(1)}>
                    {s.next} ›
                  </SetupButton>
                )}
              </div>
            </div>
          </section>
        ) : (
          <>
            {/* Edit mode: every section on one page. The heading ref lands on the first one. */}
            {sections.map((id, i) => (
              <section key={id} aria-labelledby={`setup-${id}`} className="flex flex-col gap-4 border-t-2 border-ink/15 pt-5">
                <h2 id={`setup-${id}`} ref={i === 0 ? heading : undefined} tabIndex={-1} className="font-display text-3xl text-ink outline-none">
                  {sectionTitle[id]}
                </h2>
                {sectionBody[id]}
              </section>
            ))}
            <section aria-labelledby="setup-file" className="flex flex-col gap-3 border-t-2 border-ink/15 pt-5">
              <h2 id="setup-file" className="font-display text-3xl text-ink">
                {s.file.title}
              </h2>
              <p className="font-sans text-base text-ink-soft">{s.file.exportHint}</p>
              <div className="flex flex-wrap gap-3">
                <SetupButton onClick={exportFile}>{s.file.export}</SetupButton>
                {fileButtons}
              </div>
            </section>
            {statusLine}
            <div className="sticky bottom-0 -mx-5 -mb-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink/15 bg-paper/95 px-5 py-4 backdrop-blur sm:-mx-10 sm:-mb-8 sm:px-10">
              <SetupButton tone="danger" onClick={askReset} disabled={!saved}>
                {s.reset.button}
              </SetupButton>
              <div className="flex gap-3">
                <SetupButton onClick={() => onExit('cancelled')}>{s.cancel}</SetupButton>
                <SetupButton tone="ink" className="px-6 text-lg" onClick={finish}>
                  {s.save}
                </SetupButton>
              </div>
            </div>
          </>
        )}
      </div>
      <ConfirmDialog spec={confirm} onClose={() => setConfirm(null)} />
    </dialog>
  )
}

function Summary({ draft, t, language }: { draft: Draft; t: ReturnType<typeof messagesFor>; language: Language }) {
  const s = t.setup
  const rows: [string, string][] = [
    [s.done.summaryTitle, draft.title.trim() || '—'],
    [s.done.summaryTheme, themeText(draft.theme, language).name],
    [s.done.summaryFormat, s.done.formatName(draft.format, formatMax(draft.format, Number(draft.customMaxText)))],
    [s.done.summaryPrizes, s.done.prizeCount(draft.prizes.length)],
    [s.done.summaryLanguage, LANGUAGES.find((l) => l.code === language)?.name ?? language],
  ]
  return (
    <div className="flex flex-col gap-4">
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 font-sans text-lg">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="font-type text-base text-ink-soft">{k}</dt>
            <dd className="text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="font-sans text-base text-ink-soft">{s.done.intro}</p>
      <p className="font-sans text-base text-ink-soft">{s.file.exportHint}</p>
    </div>
  )
}
