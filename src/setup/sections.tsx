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

export function EventSection({ t, draft, change }: SectionProps) {
  const s = t.setup
  return (
    <div className="flex flex-col gap-5">
      <Field label={s.event.place} hint={s.event.placeHint} optional={s.optional}>
        {({ id, describedBy }) => (
          <input
            id={id}
            data-preview="place"
            aria-describedby={describedBy}
            className={inputClass}
            value={draft.place}
            maxLength={60}
            autoComplete="off"
            onChange={(e) => change({ place: e.target.value })}
          />
        )}
      </Field>
      <Field label={s.event.name} hint={s.event.nameHint}>
        {({ id, describedBy }) => (
          <input
            id={id}
            data-preview="title"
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
            data-preview="subtitle"
            aria-describedby={describedBy}
            className={inputClass}
            value={draft.subtitle}
            maxLength={60}
            autoComplete="off"
            onChange={(e) => change({ subtitle: e.target.value })}
          />
        )}
      </Field>
      <label className="flex cursor-pointer items-center gap-3 font-sans text-base text-ink">
        <input
          type="checkbox"
          data-preview="credit"
          className={`size-5 accent-ink ${focusRing}`}
          checked={draft.showCredit}
          onChange={(e) => change({ showCredit: e.target.checked })}
        />
        {s.event.credit}
      </label>
    </div>
  )
}

/** The language picker, at the top of the panel: it changes the panel too. */
export function LanguageField({ t, language, change }: { t: Messages; language: Language; change: (patch: Partial<Draft>) => void }) {
  const s = t.setup
  return (
    <Field label={s.language}>
      {({ id }) => (
        <select id={id} className={inputClass} value={language} onChange={(e) => change({ language: e.target.value as Language })}>
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.beta ? `${l.name} (${s.beta})` : l.name}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}

/** One card per theme, each with its 2D scene as a live preview. */
export function ThemeSection({ t, draft, change, language }: SectionProps & { language: Language }) {
  const s = t.setup.theme
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 font-type text-base text-ink">{s.legend}</legend>
      <p className="mb-2 font-sans text-base text-ink-soft">{s.intro}</p>
      <div className="grid gap-4">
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

interface PrizeListProps {
  t: Messages
  prizes: PrizeDraft[]
  setPrizes: (prizes: PrizeDraft[]) => void
  /** Opens one prize's page. */
  open: (key: number) => void
}

/**
 * The prizes in game order, one row each. A row opens its prize; the arrows (or
 * dragging the row) change the order.
 */
export function PrizeList({ t, prizes, setPrizes, open }: PrizeListProps) {
  const s = t.setup.prizes
  const numbered = numberPrizes(prizes)
  const [dragFrom, setDragFrom] = useState<number | null>(null)
  const [dropAt, setDropAt] = useState<number | null>(null)
  const list = useRef<HTMLOListElement>(null)
  const move = (from: number, to: number) => {
    if (to < 0 || to >= prizes.length || from === to) return
    const next = [...prizes]
    const [p] = next.splice(from, 1)
    next.splice(to, 0, p)
    setPrizes(next)
  }
  /** After a move with the arrows, focus follows the prize to its new place. */
  const moveFocused = (from: number, by: number, dir: 'up' | 'down') => {
    const key = prizes[from].key
    move(from, from + by)
    requestAnimationFrame(() => {
      const target = list.current?.querySelector<HTMLButtonElement>(`[data-move="${dir}"][data-key="${key}"]`)
      // At either end the arrow just used is disabled: the other one takes focus.
      const other = list.current?.querySelector<HTMLButtonElement>(`[data-move="${dir === 'up' ? 'down' : 'up'}"][data-key="${key}"]`)
      if (target && !target.disabled) target.focus()
      else other?.focus()
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="font-sans text-base text-ink-soft">{s.intro}</p>
      {prizes.length === 0 && <p className="font-type text-lg text-ink">{s.empty}</p>}
      <ol ref={list} className="flex flex-col gap-2">
        {numbered.map((p, i) => {
          const label = t.prizes.eyebrow(p.game, p.stage)
          const unnamed = !p.title.trim()
          return (
            <li
              key={p.key}
              draggable
              onDragStart={(e) => {
                setDragFrom(i)
                e.dataTransfer.effectAllowed = 'move'
                e.dataTransfer.setData('text/plain', String(i))
              }}
              onDragOver={(e) => {
                if (dragFrom === null) return
                e.preventDefault()
                setDropAt(i)
              }}
              onDrop={(e) => {
                e.preventDefault()
                if (dragFrom !== null) move(dragFrom, i)
                setDragFrom(null)
                setDropAt(null)
              }}
              onDragEnd={() => {
                setDragFrom(null)
                setDropAt(null)
              }}
              data-prize-row={p.key}
              className={`flex items-center gap-2 rounded-md border-2 bg-[#f6ecd6] py-1.5 pr-1.5 pl-2 transition-colors ${
                dropAt === i && dragFrom !== i ? 'border-ink' : unnamed ? 'border-[#a3261b]/60' : 'border-ink/20'
              } ${dragFrom === i ? 'opacity-50' : ''}`}
            >
              <span aria-hidden className="cursor-grab font-type text-lg text-ink-soft/60 select-none">
                ⠿
              </span>
              <button
                type="button"
                data-open={p.key}
                onClick={() => open(p.key)}
                className={`flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-1 text-left ${focusRing}`}
              >
                {p.image ? (
                  <img src={imageSrc(p.image)} alt="" className="size-11 shrink-0 rounded bg-night-2 object-cover" />
                ) : (
                  <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded bg-paper-2 font-display text-xl text-ink-soft">
                    {p.game}
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block truncate font-type text-xs tracking-[0.12em] text-ink-soft uppercase">{label}</span>
                  <span className={`block truncate font-sans text-base font-semibold ${unnamed ? 'text-[#8a1f16]' : 'text-ink'}`}>
                    {unnamed ? s.noName : p.title}
                  </span>
                </span>
                <span aria-hidden className="ml-auto pr-1 font-type text-xl text-ink-soft">
                  ›
                </span>
              </button>
              <span className="flex shrink-0 flex-col" role="group" aria-label={unnamed ? s.noName : p.title}>
                <button
                  type="button"
                  data-move="up"
                  data-key={p.key}
                  disabled={i === 0}
                  aria-label={s.moveUp}
                  onClick={() => moveFocused(i, -1, 'up')}
                  className={`cursor-pointer rounded px-2 leading-5 text-ink hover:bg-ink/10 disabled:cursor-default disabled:opacity-25 ${focusRing}`}
                >
                  ▲
                </button>
                <button
                  type="button"
                  data-move="down"
                  data-key={p.key}
                  disabled={i === prizes.length - 1}
                  aria-label={s.moveDown}
                  onClick={() => moveFocused(i, 1, 'down')}
                  className={`cursor-pointer rounded px-2 leading-5 text-ink hover:bg-ink/10 disabled:cursor-default disabled:opacity-25 ${focusRing}`}
                >
                  ▼
                </button>
              </span>
            </li>
          )
        })}
      </ol>
      <div>
        <SetupButton
          onClick={() => {
            const key = newPrizeKey()
            setPrizes([...prizes, { key, title: '', itemsText: '' }])
            open(key)
          }}
        >
          <span aria-hidden>+</span> {s.add}
        </SetupButton>
      </div>
    </div>
  )
}

interface PrizeFormProps {
  t: Messages
  prize: PrizeDraft
  /** Show the missing name as an error: after Começar found it, or once the field was left empty. */
  showError: boolean
  onChange: (patch: Partial<PrizeDraft>) => void
  onRemove: () => void
}

/** Everything about one prize. */
export function PrizeForm({ t, prize, showError, onChange, onRemove }: PrizeFormProps) {
  const s = t.setup.prizes
  const file = useRef<HTMLInputElement>(null)
  const [photoError, setPhotoError] = useState(false)
  const [busy, setBusy] = useState(false)
  const [left, setLeft] = useState(false)
  const nameError = (showError || left) && !prize.title.trim() ? s.nameError : undefined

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
    <div className="flex flex-col gap-5">
      <Field label={s.name} id={`prize-name-${prize.key}`} error={nameError}>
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
            onBlur={() => setLeft(true)}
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

      <div className="flex flex-col gap-3">
        <span className="font-type text-base text-ink">
          {s.photo} <span className="font-sans text-sm text-ink-soft">({t.setup.optional})</span>
        </span>
        <div className="flex flex-wrap items-start gap-4">
          {prize.image && (
            <img src={imageSrc(prize.image)} alt={prize.alt || prize.title} className="aspect-[4/5] w-28 rounded bg-night-2 object-cover shadow" />
          )}
          <div className="flex flex-col items-start gap-2">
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
          </div>
        </div>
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

      <div className="border-t-2 border-dashed border-ink/20 pt-4">
        <SetupButton tone="danger" onClick={onRemove}>
          {s.remove}
        </SetupButton>
      </div>
    </div>
  )
}
