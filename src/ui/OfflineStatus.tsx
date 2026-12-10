import { useOffline } from '../game/useOffline'

const COPY = {
  ready: 'Pronto para funcionar sem internet',
  preparing: 'A preparar o modo sem internet… mantém a página aberta',
  unsupported: 'Este navegador não guarda o jogo para usar sem internet',
} as const

/** Shown on the start and pause screens only, so operators can check before leaving home. */
export function OfflineStatus() {
  const { status, needRefresh, update } = useOffline()
  return (
    <div className="mt-[3vh] flex flex-col items-center gap-[1vh] font-type text-[1.8vh] text-ink-soft">
      <p role="status" className="flex items-center gap-[1vh]">
        <span
          aria-hidden
          className={`inline-block size-[1.3vh] rounded-full ${
            status === 'ready' ? 'bg-[#5f7a2e]' : status === 'preparing' ? 'animate-pulse bg-gold' : 'bg-ink/40'
          }`}
        />
        {COPY[status]}
      </p>
      {needRefresh && (
        <p className="flex items-center gap-[1.2vh]">
          Há uma versão nova.
          <button type="button" onClick={update} className="cursor-pointer underline decoration-dotted underline-offset-4 hover:text-ink">
            Atualizar agora
          </button>
        </p>
      )}
    </div>
  )
}
