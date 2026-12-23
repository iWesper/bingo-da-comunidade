/** What the 3D canvas is doing right now, for the `?fps` meter. No three.js here: the meter loads without it. */
export const stats = {
  /** render resolution in use, or null when there's no 3D on screen */
  dpr: null as number | null,
  /** 3D frames drawn since the page loaded */
  frames: 0,
}
