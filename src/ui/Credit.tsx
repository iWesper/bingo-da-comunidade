import { CREDIT, CREDIT_AUTHOR } from '../config'
import { useText } from '../i18n/context'

/**
 * "Criado por Luís Costa · RH+ …". The author's name links to their site, in a
 * new tab so the game keeps running. The Personalizar preview shows it as text.
 */
export function Credit({ className, link = true }: { className?: string; link?: boolean }) {
  const t = useText()
  const text = t.start.credit(CREDIT)
  const at = text.indexOf(CREDIT_AUTHOR.name)
  if (!link || at < 0) return <p className={className}>{text}</p>
  return (
    <p className={className}>
      {text.slice(0, at)}
      <a
        href={CREDIT_AUTHOR.url}
        target="_blank"
        rel="noopener"
        className="underline decoration-current/30 underline-offset-[0.2em] transition-[text-decoration-color] hover:decoration-current"
      >
        {CREDIT_AUTHOR.name}
      </a>
      {text.slice(at + CREDIT_AUTHOR.name.length)}
    </p>
  )
}
