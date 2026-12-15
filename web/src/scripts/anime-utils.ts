// Shared helpers for the anime.js blocks. anime.js itself is imported lazily inside each block,
// so pages without these blocks never download it.
export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Runs `cb` once when `el` first scrolls into view. */
export function onView(el: Element, cb: () => void, rootMargin = '0px 0px -12% 0px') {
  if (!('IntersectionObserver' in window)) {
    cb()
    return
  }
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect()
        cb()
      }
    },
    {rootMargin},
  )
  io.observe(el)
}
