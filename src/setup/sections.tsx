import { useRef, useState } from 'react'
import { CUSTOM_MAX, CUSTOM_MIN, type FormatKind } from '../game/format'
import type { Messages } from '../i18n/pt-PT'
import { LANGUAGES, type Language } from '../i18n/languages'
import { shrinkPhoto } from '../settings/photo'
import { numberPrizes } from '../settings/prizes'
import { imageSrc } from '../settings/settings'
import { THEMES } from '../themes'
import { THEME_IDS, themeText } from '../themes/catalog'
import { newPrizeKey, type Draft, type DraftErrors, type PrizeDraft } from './draft'
import { Field, focusRing, inputClass, SetupButton } from './fields'

interface SectionProps {
  t: Messages
  draft: Draft
  errors: DraftErrors
  change: (patch: Partial<Draft>) => void
}

export function EventSection({ t, draft, change, language }: SectionProps & { language: Language }) {
  const s = t.setup
  return (
    <div className="flex flex-col gap-5">
      <Field label={s.language}>
        {({ id }) => (
          <select
            id={id}
            className={inputClass}
            value={language}
            onChange={(e) => change({ language: e.target.value as Language })}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.beta ? `${l.name} (${s.beta})` : l.name}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field label={s.event.name} hint={s.event.nameHint}>
        {({ id, describedBy }) => (
          <input
            id={id}
            aria-describedby={describedBy}
            className={inputClass}
            value={draft.title}
            maxLength={40}
            autoComplete="off"
            onChange={(e) => change({ title: e.target.value })}
          />
        )}
      </Field>
      <Field label={s.event.subtitle} hint={s.event.subtitleHint} optional={s.optional}>
        {({ id, describedBy }) => (
          <input
            id={id}
            aria-describedby={describedBy}
            className={inputClass}
            value={draft.subtitle}
            maxLength={60}
            autoComplete="off"
            onChange={(e) => change({ subtitle: e.target.value })}
          />
        )}
      </Field>
      <Field label={s.event.place} hint={s.event.placeHint} optional={s.optional}>
        {({ id, describedBy }) => (
          <input
            id={id}
            aria-describedby={describedBy}
            className={inputClass}
            value={draft.place}
            maxLength={60}
            autoComplete="off"
            onChange={(e) => change({ place: e.target.value })}
          />
        )}
      </Field>
      <details className="rounded-md border-2 border-ink/20 px-4 py-3">
        <summary className={`cursor-pointer rounded font-type text-base text-ink ${focusRing}`}>{s.event.advanced}</summary>
        <label className="mt-3 flex cursor-pointer items-center gap-3 font-sans text-base text-ink">
          <input
            type="checkbox"
            className={`size-5 accent-ink ${focusRing}`}
            checked={draft.showCredit}
            onChange={(e) => change({ showCredit: e.target.checked })}
          />
          {s.event.credit}
        </label>
      </details>
    </div>
  )
}

/** One card per theme, each with its 2D scene as a live preview. */
export function ThemeSection({ t, draft, change, language }: SectionProps & { language: Language }) {
  const s = t.setup.theme
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 font-type text-base text-ink">{s.legend}</legend>
      <p className="mb-2 font-sans text-base text-ink-soft">{s.intro}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {THEME_IDS.map((id) => {
          const words = themeText(id, language)
          const { Stage2D } = THEMES[id]
          const chosen = draft.theme === id
          return (
            <label
              key={id}
              className={`flex cursor-pointer flex-col overflow-hidden rounded-md border-2 transition-colors ${chosen ? 'border-ink bg-paper-2/50' : 'border-ink/20 hover:border-ink/40'}`}
            >
              {/* the scene on its own backdrop, standing still */}
              <span data-theme={id} className="backdrop relative block aspect-[16/8] w-full">
                <Stage2D stage="done" hasNumber seed={3} covered />
              </span>
              <span className="flex items-start gap-3 px-4 py-3">
                <input
                  type="radio"
                  name="theme"
                  className={`mt-1 size-5 shrink-0 accent-ink ${focusRing}`}
                  checked={chosen}
                  onChange={() => change({ theme: id })}
                  aria-describedby={`theme-${id}-hint`}
                />
                <span>
                  <span className="block font-display text-2xl leading-tight text-ink">{words.name}</span>
                  <span id={`theme-${id}-hint`} className="block font-sans text-sm text-ink-soft">
                    {words.description}
                  </span>
                </span>
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

export function FormatSection({ t, draft, errors, change }: SectionProps) {
  const s = t.setup.format
  const options: { kind: FormatKind; label: string; hint: string }[] = [
    { kind: '90', label: s.n90, hint: s.n90Hint },
    { kind: '75', label: s.n75, hint: s.n75Hint },
    { kind: 'custom', label: s.custom, hint: s.customHint },
  ]
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 font-type text-base text-ink">{s.legend}</legend>
      {options.map((o) => (
        <div
          key={o.kind}
          className={`rounded-md border-2 px-4 py-3 transition-colors ${draft.format === o.kind ? 'border-ink bg-paper-2/50' : 'border-ink/20'}`}
        >
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="radio"
              name="format"
              className={`mt-1 size-5 shrink-0 accent-ink ${focusRing}`}
              checked={draft.format === o.kind}
              onChange={() => change({ format: o.kind })}
              aria-describedby={`format-${o.kind}-hint`}
            />
            <span>
              <span className="block font-display text-2xl leading-tight text-ink">{o.label}</span>
              <span id={`format-${o.kind}-hint`} className="block font-sans text-sm text-ink-soft">
                {o.hint}
              </span>
            </span>
          </label>
          {o.kind === 'custom' && draft.format === 'custom' && (
            <div className="mt-3 max-w-md pl-8 [&_input]:max-w-32">
              <Field label={s.customMax} error={errors.customMax ? s.customError(CUSTOM_MIN, CUSTOM_MAX) : undefined}>
                {({ id, describedBy, invalid }) => (
                  <input
                    id={id}
                    data-error-field="customMax"
                    aria-describedby={describedBy}
                    aria-invalid={invalid || undefined}
                    className={inputClass}
                    type="number"
                    inputMode="numeric"
                    min={CUSTOM_MIN}
                    max={CUSTOM_MAX}
                    value={draft.customMaxText}
                    onChange={(e) => change({ customMaxText: e.target.value })}
                  />
                )}
              </Field>
            </div>
          )}
        </div>
      ))}
    </fieldset>
  )
}

export function PrizesSection({ t, draft, errors, change }: SectionProps) {
  const s = t.setup.prizes
  const numbered = numberPrizes(draft.prizes)
  const setPrizes = (prizes: PrizeDraft[]) => change({ prizes })
  const update = (key: number, patch: Partial<PrizeDraft>) =>
    setPrizes(draft.prizes.map((p) => (p.key === key ? { ...p, ...patch } : p)))
  const move = (i: number, by: number) => {
    const next = [...draft.prizes]
    const [p] = next.splice(i, 1)
    next.splice(i + by, 0, p)
    setPrizes(next)
  }
  const addButton = useRef<HTMLButtonElement>(null)

  return (
    <div className="flex flex-col gap-5">
      <p className="font-sans text-base text-ink-soft">{s.intro}</p>
      {draft.prizes.length === 0 && <p className="font-type text-lg text-ink">{s.empty}</p>}
      <ol className="flex flex-col gap-5">
        {numbered.map((p, i) => (
          <PrizeEditor
            key={p.key}
            t={t}
            prize={p}
            label={t.prizes.eyebrow(p.game, p.stage)}
            error={errors[`prize-${p.key}`] ? s.nameError : undefined}
            first={i === 0}
            last={i === draft.prizes.length - 1}
            onChange={(patch) => update(p.key, patch)}
            onMove={(by) => move(i, by)}
            onRemove={() => {
              setPrizes(draft.prizes.filter((q) => q.key !== p.key))
              addButton.current?.focus()
            }}
          />
        ))}
      </ol>
      <div>
        <SetupButton
          ref={addButton}
          onClick={() => {
            const key = newPrizeKey()
            setPrizes([...draft.prizes, { key, title: '', itemsText: '' }])
            // the new prize's name field, once it's on the page
            requestAnimationFrame(() => document.getElementById(`prize-name-${key}`)?.focus())
          }}
        >
          <span aria-hidden>+</span> {s.add}
        </SetupButton>
      </div>
    </div>
  )
}

interface PrizeEditorProps {
  t: Messages
  prize: PrizeDraft
  label: string
  error?: string
  first: boolean
  last: boolean
  onChange: (patch: Partial<PrizeDraft>) => void
  onMove: (by: number) => void
  onRemove: () => void
}

function PrizeEditor({ t, prize, label, error, first, last, onChange, onMove, onRemove }: PrizeEditorProps) {
  const s = t.setup.prizes
  const file = useRef<HTMLInputElement>(null)
  const [photoError, setPhotoError] = useState(false)
  const [busy, setBusy] = useState(false)
  const headingId = `prize-heading-${prize.key}`

  const choosePhoto = async (f: File | undefined) => {
    if (!f) return
    setBusy(true)
    setPhotoError(false)
    try {
      onChange({ image: await shrinkPhoto(f) })
    } catch {
      setPhotoError(true)
    } finally {
      setBusy(false)
      if (file.current) file.current.value = ''
    }
  }

  return (
    <li aria-labelledby={headingId} className="rounded-md border-2 border-ink/25 bg-[#f6ecd6] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 id={headingId} className="font-type text-sm tracking-[0.15em] text-ink-soft uppercase">
          {label}
        </h3>
        <div className="flex gap-1" role="group" aria-label={s.actions(label)}>
          <SetupButton tone="quiet" disabled={first} onClick={() => onMove(-1)}>
            <span aria-hidden>↑</span> {s.moveUp}
          </SetupButton>
          <SetupButton tone="quiet" disabled={last} onClick={() => onMove(1)}>
            <span aria-hidden>↓</span> {s.moveDown}
          </SetupButton>
          <SetupButton tone="quiet" className="text-[#8a1f16]" onClick={onRemove}>
            {s.remove}
          </SetupButton>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex flex-col gap-4">
          <Field label={s.name} id={`prize-name-${prize.key}`} error={error}>
            {({ id, describedBy, invalid }) => (
              <input
                id={id}
                data-error-field={`prize-${prize.key}`}
                aria-describedby={describedBy}
                aria-invalid={invalid || undefined}
                className={inputClass}
                value={prize.title}
                maxLength={40}
                autoComplete="off"
                onChange={(e) => onChange({ title: e.target.value })}
              />
            )}
          </Field>
          <Field label={s.for} hint={s.forHint}>
            {({ id, describedBy }) => (
              <select
                id={id}
                aria-describedby={describedBy}
                className={inputClass}
                value={prize.stage ?? ''}
                onChange={(e) => onChange({ stage: (e.target.value || undefined) as PrizeDraft['stage'] })}
              >
                <option value="">{s.forGame}</option>
                <option value="line">{s.forLine}</option>
                <option value="bingo">{s.forBingo}</option>
              </select>
            )}
          </Field>
          <Field label={s.detail} optional={t.setup.optional}>
            {({ id }) => (
              <input
                id={id}
                className={inputClass}
                value={prize.detail ?? ''}
                maxLength={60}
                autoComplete="off"
                onChange={(e) => onChange({ detail: e.target.value })}
              />
            )}
          </Field>
          <Field label={s.items} hint={s.itemsHint} optional={t.setup.optional}>
            {({ id, describedBy }) => (
              <textarea
                id={id}
                aria-describedby={describedBy}
                className={`${inputClass} min-h-24`}
                rows={3}
                value={prize.itemsText}
                onChange={(e) => onChange({ itemsText: e.target.value })}
              />
            )}
          </Field>
        </div>

        <div className="flex flex-col gap-3 sm:w-48">
          <span className="font-type text-base text-ink">
            {s.photo} <span className="font-sans text-sm text-ink-soft">({t.setup.optional})</span>
          </span>
          {prize.image && (
            <img
              src={imageSrc(prize.image)}
              alt={prize.alt || prize.title}
              className="aspect-[4/5] w-40 rounded bg-night-2 object-cover shadow"
            />
          )}
          <input
            ref={file}
            type="file"
            accept="image/*"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            data-photo-input={prize.key}
            onChange={(e) => choosePhoto(e.target.files?.[0])}
          />
          <SetupButton disabled={busy} onClick={() => file.current?.click()}>
            {prize.image ? s.changePhoto : s.addPhoto}
          </SetupButton>
          {prize.image && (
            <SetupButton tone="quiet" onClick={() => onChange({ image: undefined, alt: undefined })}>
              {s.removePhoto}
            </SetupButton>
          )}
          {photoError && (
            <p role="alert" className="font-sans text-sm font-semibold text-[#a3261b]">
              {s.photoError}
            </p>
          )}
          {prize.image && (
            <Field label={s.photoAlt} hint={s.photoAltHint} optional={t.setup.optional}>
              {({ id, describedBy }) => (
                <input
                  id={id}
                  aria-describedby={describedBy}
                  className={inputClass}
                  value={prize.alt ?? ''}
                  maxLength={120}
                  autoComplete="off"
                  onChange={(e) => onChange({ alt: e.target.value })}
                />
              )}
            </Field>
          )}
        </div>
      </div>
    </li>
  )
}
