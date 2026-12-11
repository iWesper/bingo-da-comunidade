const KEY = 'bingo-da-comunidade:welcomed'

/** Whether Personalizar has been opened in this browser. Until then, the start card says it's there. */
export function isWelcomed(): boolean {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function markWelcomed(): void {
  try {
    localStorage.setItem(KEY, '1')
  } catch {
    // Storage blocked: the hint shows again on the next visit.
  }
}
