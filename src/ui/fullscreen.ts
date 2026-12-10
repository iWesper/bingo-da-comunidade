/** iPhone Safari has no Fullscreen API for pages; hide the button there. */
export const canFullscreen = typeof document !== 'undefined' && !!document.fullscreenEnabled

/** Toggles browser fullscreen (hides tabs and address bar on the projector). */
export function toggleFullscreen() {
  try {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void document.documentElement.requestFullscreen()
  } catch {
    // Not allowed here (e.g. iframe); F11 still works.
  }
}
