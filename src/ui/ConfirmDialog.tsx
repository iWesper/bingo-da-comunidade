import { useText } from '../i18n/context'
import { Modal } from './Modal'
import { TicketButton } from './TicketButton'

export interface ConfirmSpec {
  title: string
  body?: string
  confirmLabel: string
  onConfirm: () => void
  /** Runs when it's cancelled (the button, Esc), not when it's confirmed. */
  onCancel?: () => void
}

/**
 * Focus starts on "Cancelar" so a stray Space (the draw key) cancels.
 * Enter confirms on purpose, Esc cancels.
 */
export function ConfirmDialog({ spec, onClose }: { spec: ConfirmSpec | null; onClose: () => void }) {
  const t = useText()
  const confirm = () => {
    spec?.onConfirm()
    onClose()
  }
  const cancel = () => {
    spec?.onCancel?.()
    onClose()
  }
  return (
    <Modal
      open={spec !== null}
      onClose={cancel}
      label={spec?.title ?? t.confirm.fallbackTitle}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          confirm()
        }
      }}
    >
      {spec && (
        <div className="paper w-[min(70vw,80vh)] -rotate-1 px-[5vh] py-[4.5vh] text-center portrait:w-[90vw] portrait:px-[5vw] portrait:py-[7vw]">
          <h2 className="font-display text-[6vh] leading-none portrait:text-[9vw]">{spec.title}</h2>
          {spec.body && <p className="mt-[2vh] font-type text-[2.4vh] text-ink-soft">{spec.body}</p>}
          <div className="mt-[4vh] flex flex-wrap justify-center gap-[2.5vh]">
            <TicketButton autoFocus onClick={cancel} className="!bg-paper-2">
              {t.confirm.cancel} <kbd className="opacity-60 touch:hidden">Esc</kbd>
            </TicketButton>
            <TicketButton tone="ink" onClick={confirm}>
              {spec.confirmLabel} <kbd className="opacity-60 touch:hidden">Enter</kbd>
            </TicketButton>
          </div>
        </div>
      )}
    </Modal>
  )
}
