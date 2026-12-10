import { HAS_PRIZES } from './Prizes'

const KEYS: [string[], string][] = [
  [['Espaço'], 'Tirar número (outra vez: saltar)'],
  [['B'], 'Bingo? Abre a verificação do cartão'],
  [['V'], 'Ver o painel de números'],
  ...(HAS_PRIZES ? [[['P'], 'Mostrar os prémios'] as [string[], string]] : []),
  [['Ctrl/⌘', 'Z'], 'Anular o último número'],
  [['M'], 'Som ligado / desligado'],
  [['F'], 'Ecrã inteiro'],
  [['?'], 'Mostrar / esconder atalhos (ou H)'],
  [['Esc'], 'Fechar painel / cancelar'],
]

/** `columns={2}` packs it onto the start card without overflowing short screens. */
export function ShortcutLegend({ className = '', columns = 1 }: { className?: string; columns?: 1 | 2 }) {
  const grid = columns === 2 ? 'grid-cols-[auto_1fr_auto_1fr] gap-x-[2vh]' : 'grid-cols-[auto_1fr] gap-x-[2.5vh]'
  return (
    <dl className={`grid items-center gap-y-[1.4vh] text-left ${grid} ${className}`}>
      {KEYS.map(([keys, label]) => (
        <div key={label} className="contents">
          <dt className="flex justify-end gap-[0.6vh]">
            {keys.map((k) => (
              <kbd
                key={k}
                className="min-w-[4vh] rounded-[0.5vh] border border-ink/40 bg-paper-2 px-[1vh] py-[0.3vh] text-center font-type text-[2.1vh] shadow-[0_0.3vh_0_rgb(92_35_21/0.35)]"
              >
                {k}
              </kbd>
            ))}
          </dt>
          <dd className="font-type text-[2.2vh]">{label}</dd>
        </div>
      ))}
    </dl>
  )
}
