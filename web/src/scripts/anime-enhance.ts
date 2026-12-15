// Opt-in anime.js enhancements for existing blocks. A block opts in with data-anime="icons | numbers | checks | path"
// (set from its "Animation" field in the Studio). anime.js loads only on pages that use one, and only the
// reduced-motion-safe end state is shown when the visitor prefers less motion.
import {onView, prefersReducedMotion} from './anime-utils'

const SHAPES = 'path, circle, line, rect, polyline, polygon, ellipse'
let started = false

export async function initAnimeEnhancements() {
  if (started) return
  started = true
  const hosts = Array.from(document.querySelectorAll<HTMLElement>('[data-anime]'))
  if (hosts.length === 0 || prefersReducedMotion()) return
  const {animate, createTimeline, stagger, svg, utils} = await import('animejs')

  // Draws every icon in `scope` as if pencilled in, one after another.
  const drawIcons = (scope: ParentNode, start = 0, step = 140) => {
    const icons = Array.from(scope.querySelectorAll<SVGElement>('svg.lucide'))
    return icons.map((icon, i) => {
      const shapes = Array.from(icon.querySelectorAll<SVGElement>(SHAPES))
      const drawn = svg.createDrawable(shapes as any)
      return () =>
        animate(drawn, {draw: ['0 0', '0 1'], duration: 950, delay: stagger(70, {start: start + i * step}), ease: 'inOutQuad'})
    })
  }
  const hideIcons = (scope: ParentNode) => {
    scope.querySelectorAll<SVGElement>('svg.lucide').forEach((icon) => {
      const drawn = svg.createDrawable(Array.from(icon.querySelectorAll<SVGElement>(SHAPES)) as any)
      utils.set(drawn, {draw: '0 0'})
    })
  }

  hosts.forEach((host) => {
    const kind = host.dataset.anime

    if (kind === 'icons') {
      hideIcons(host)
      const plays = drawIcons(host)
      onView(host, () => plays.forEach((p) => p()))
    }

    if (kind === 'numbers') {
      // Outlined numerals roll up to their value and flash orange; the icon beside each one draws itself.
      const nums = Array.from(host.querySelectorAll<HTMLElement>('[data-num]'))
      nums.forEach((n) => (n.textContent = '00'))
      hideIcons(host)
      const plays = drawIcons(host, 200, 160)
      onView(host, () => {
        plays.forEach((p) => p())
        nums.forEach((el, i) => {
          const target = Number(el.dataset.num)
          const state = {n: 0}
          animate(state, {
            n: target,
            duration: 700 + i * 60,
            delay: i * 160,
            ease: 'outExpo',
            onUpdate: () => (el.textContent = String(Math.round(state.n)).padStart(2, '0')),
            onComplete: () => (el.textContent = String(target).padStart(2, '0')),
          })
          animate(el, {color: ['rgba(248,125,13,0)', 'rgba(248,125,13,0.55)', 'rgba(248,125,13,0.12)'], duration: 1100, delay: i * 160, ease: 'outQuad'})
        })
      })
    }

    if (kind === 'checks') {
      // Row by row, top to bottom: the check is drawn, the row label flashes orange, the grey dots settle in.
      const rows = Array.from(host.querySelectorAll<HTMLElement>('tbody tr'))
      const checks = rows.map((r) => r.querySelector<SVGElement>('svg.lucide'))
      checks.forEach((c) => c && utils.set(svg.createDrawable(Array.from(c.querySelectorAll<SVGElement>(SHAPES))) as any, {draw: '0 0'}))
      const dots = Array.from(host.querySelectorAll<HTMLElement>('tbody td .bg-line-strong'))
      utils.set(dots, {scale: 0, opacity: 0})
      onView(host, () => {
        const tl = createTimeline({defaults: {ease: 'outQuad'}})
        rows.forEach((row, i) => {
          const at = 300 + i * 330
          const c = checks[i]
          if (c) tl.add(svg.createDrawable(Array.from(c.querySelectorAll<SVGElement>(SHAPES))) as any, {draw: ['0 0', '0 1'], duration: 420}, at)
          const label = row.querySelector<HTMLElement>('th[scope=row]')
          if (label) tl.add(label, {color: ['#101828', '#F87D0D', '#101828'], duration: 900, ease: 'inOutQuad'}, at)
          tl.add(Array.from(row.querySelectorAll<HTMLElement>('td .bg-line-strong')), {scale: [0, 1], opacity: [0, 1], duration: 400, delay: stagger(80)}, at + 120)
        })
      }, '0px 0px -20% 0px')
    }

    if (kind === 'path') {
      // A line runs through the four step numbers; a light travels along it and each number lights up as it passes.
      const line = host.querySelector<HTMLElement>('[data-anime-line]')
      const dot = host.querySelector<HTMLElement>('[data-anime-dot]')
      const nodes = Array.from(host.querySelectorAll<HTMLElement>('[data-anime-node]'))
      if (!line || !dot || window.matchMedia('(max-width: 1023px)').matches) return
      utils.set(line, {scaleX: 0})
      utils.set(dot, {opacity: 0})
      onView(host, () => {
        const total = host.clientWidth
        const dur = 2600
        const hostLeft = host.getBoundingClientRect().left
        const tl = createTimeline({defaults: {ease: 'inOutSine'}})
        tl.add(line, {scaleX: [0, 1], duration: dur}, 0)
          .add(dot, {opacity: [0, 1], duration: 200}, 0)
          .add(dot, {translateX: [0, total], duration: dur}, 0)
          .add(dot, {opacity: [1, 0], duration: 300}, dur)
        nodes.forEach((n) => {
          const r = n.getBoundingClientRect()
          const at = Math.max(0, ((r.left + r.width / 2 - hostLeft) / total) * dur - 120)
          tl.add(n, {scale: [1, 1.25, 1], duration: 500, ease: 'outBack'}, at)
        })
      })
    }
  })
}
