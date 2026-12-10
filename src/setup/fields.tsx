import { useId, type ComponentProps, type ReactNode } from 'react'

/**
 * Form pieces for the setup screen. Unlike the stage, which scales with the
 * screen, the setup is read up close and sized in rem, so browser zoom works.
 */

export const inputClass =
  'w-full rounded-md border-2 border-ink/35 bg-[#fbf5e6] px-3 py-2 font-sans text-lg text-ink shadow-inner placeholder:text-ink-soft/50 focus-visible:border-ink aria-invalid:border-[#a3261b]'

/** Focus is drawn by the `.setup :focus-visible` rule in index.css; this only rounds it. */
export const focusRing = 'rounded-sm'

interface FieldProps {
  label: string
  /** The control's id, when it needs a known one (to move focus to it). */
  id?: string
  hint?: string
  optional?: string
  error?: string
  /** Renders the control with the ids it needs to be labelled and described. */
  children: (ids: { id: string; describedBy: string | undefined; invalid: boolean }) => ReactNode
}

/** A label, the control, a hint and an error message, wired together for screen readers. */
export function Field({ label, id: given, hint, optional, error, children }: FieldProps) {
  const generated = useId()
  const id = given ?? generated
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-type text-base text-ink">
        {label}
        {optional && <span className="ml-2 font-sans text-sm text-ink-soft">({optional})</span>}
      </label>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {error && (
        <p id={errorId} className="font-sans text-sm font-semibold text-[#a3261b]">
          {error}
        </p>
      )}
      {hint && (
        <p id={hintId} className="font-sans text-sm text-ink-soft">
          {hint}
        </p>
      )}
    </div>
  )
}

type ButtonProps = ComponentProps<'button'> & { tone?: 'ink' | 'paper' | 'quiet' | 'danger' }

/** A plain, readable button for the setup screen. */
export function SetupButton({ tone = 'paper', className = '', ...rest }: ButtonProps) {
  const tones = {
    ink: 'bg-ink text-paper hover:bg-[#4a1b10]',
    paper: 'border-2 border-ink/40 bg-paper-2/60 text-ink hover:bg-paper-2',
    quiet: 'text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink',
    danger: 'border-2 border-[#a3261b]/50 text-[#8a1f16] hover:bg-[#a3261b]/10',
  }
  const shape = tone === 'quiet' ? 'px-1 py-1' : 'rounded-md px-4 py-2.5'
  return (
    <button
      type="button"
      className={`inline-flex cursor-pointer items-center justify-center gap-2 font-type text-base tracking-wide transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${shape} ${tones[tone]} ${focusRing} ${className}`}
      {...rest}
    />
  )
}
