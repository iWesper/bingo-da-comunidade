const KEY = 'bingo-da-comunidade:welcomed'

/** Whether this browser has already seen the guided setup (and set up or skipped it). */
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
    // Storage blocked: the guided setup shows again on the next visit.
  }
}
