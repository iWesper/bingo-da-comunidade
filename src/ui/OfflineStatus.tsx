import { useOffline } from '../game/useOffline'
import { useText } from '../i18n/context'

/** Shown on the start and pause screens only, so operators can check before leaving home. */
export function OfflineStatus() {
  const { status, needRefresh, update } = useOffline()
  const t = useText()
  return (
    <div className="mt-[3vh] flex flex-col items-center gap-[1vh] font-type text-[1.8vh] text-ink-soft">
      <p role="status" className="flex items-center gap-[1vh]">
        <span
          aria-hidden
          className={`inline-block size-[1.3vh] rounded-full ${
            status === 'ready' ? 'bg-[#5f7a2e]' : status === 'preparing' ? 'animate-pulse bg-gold' : 'bg-ink/40'
          }`}
        />
        {t.offline[status]}
      </p>
      {needRefresh && (
        <p className="flex items-center gap-[1.2vh]">
          {t.offline.update}
          <button type="button" onClick={update} className="cursor-pointer underline decoration-dotted underline-offset-4 hover:text-ink">
            {t.offline.updateNow}
          </button>
        </p>
      )}
    </div>
  )
}
