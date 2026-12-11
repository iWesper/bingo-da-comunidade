import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

interface Props {
  open: boolean
  onClose: () => void
  label: string
  children: ReactNode
  onKeyDown?: (e: KeyboardEvent<HTMLDialogElement>) => void
}

/** How long the closing animation gets before the dialog really closes (see index.css). */
const CLOSE_MS = 150

/**
 * Native modal <dialog>: focus trapping, Esc and top-layer for free.
 * Opens and closes with a short animation; the content is kept while it animates out.
 */
export function Modal({ open, onClose, label, children, onKeyDown }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [kept, setKept] = useState<ReactNode>(null)
  if (open && kept !== children) setKept(children)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open) {
      delete d.dataset.closing
      if (!d.open) d.showModal()
      // showModal focuses the first button; a dialog can name a better one
      d.querySelector<HTMLElement>('[data-autofocus]')?.focus()
      return
    }
    if (!d.open) return
    d.dataset.closing = ''
    const id = window.setTimeout(() => {
      delete d.dataset.closing
      d.close()
      setKept(null)
    }, CLOSE_MS)
    return () => clearTimeout(id)
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      // Before any click or key press, the browser can close the dialog on Esc without a
      // cancel event: the page still has to hear about it.
      onClose={() => {
        if (open) onClose()
      }}
      onKeyDown={(e) => {
        // Keys pressed in a dialog stay in it: otherwise the page's own hotkeys see the same
        // press after this one closed the dialog, and the toggle key (V, P) reopens it.
        e.stopPropagation()
        if (open) onKeyDown?.(e)
      }}
      className="m-auto"
    >
      {open ? children : kept}
    </dialog>
  )
}
