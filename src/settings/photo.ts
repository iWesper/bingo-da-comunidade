/** Longest side of a prize photo kept in the setup. Sharp on a projector, small enough to store. */
export const PHOTO_EDGE = 1024

/**
 * Shrinks a photo from the computer or phone and returns it as a JPEG data URL,
 * ready to keep in the setup. Throws if the file isn't an image the browser can open.
 */
export async function shrinkPhoto(file: Blob, edge = PHOTO_EDGE, quality = 0.8): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, edge / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('No 2D canvas')
  // JPEG has no transparency: put a transparent PNG on paper-white, not black.
  ctx.fillStyle = '#efe3c8'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', quality)
}
