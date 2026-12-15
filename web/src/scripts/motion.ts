// Site motion: smooth scroll, split-text reveals, scroll-scrubbed effects and pointer interactions.
// Everything is skipped when the visitor prefers reduced motion.
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const finePointer = window.matchMedia('(pointer: fine)').matches

/* ---------- Smooth scroll ---------- */
let lenis: Lenis | null = null
if (!reduce) {
  lenis = new Lenis({lerp: 0.1, wheelMultiplier: 1})
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis?.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
}

// In-page links (e.g. "#audit-form") glide instead of jumping.
document.querySelectorAll<HTMLAnchorElement>('a[href*="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const url = new URL(link.href, location.href)
    if (url.pathname !== location.pathname || !url.hash) return
    const target = document.querySelector<HTMLElement>(url.hash)
    if (!target) return
    event.preventDefault()
    if (lenis) lenis.scrollTo(target, {offset: -90, duration: 1.4})
    else target.scrollIntoView({block: 'start'})
    history.replaceState(null, '', url.hash)
  })
})
;(window as any).__scrollTo = (el: HTMLElement) =>
  lenis ? lenis.scrollTo(el, {offset: -90, duration: 1.4}) : el.scrollIntoView({block: 'start'})

/* ---------- Split text into words (keeps the text readable to screen readers) ---------- */
function splitWords(el: HTMLElement) {
  if (el.dataset.splitDone) return el.querySelectorAll<HTMLElement>('.split-word')
  const text = el.textContent?.trim() ?? ''
  el.setAttribute('aria-label', text)
  el.innerHTML = text
    .split(/\s+/)
    .map((w) => `<span class="split-line" aria-hidden="true"><span class="split-word">${w}</span></span>`)
    .join(' ')
  el.dataset.splitDone = '1'
  return el.querySelectorAll<HTMLElement>('.split-word')
}

/* ---------- Nav: hides on scroll down, returns on scroll up ---------- */
const nav = document.querySelector<HTMLElement>('[data-nav]')
if (nav) {
  ScrollTrigger.create({
    start: 'top -80',
    onUpdate: (self) => {
      nav.dataset.scrolled = '1'
      if (reduce) return
      gsap.to(nav, {yPercent: self.direction === 1 && self.scroll() > 400 ? -110 : 0, duration: 0.45, ease: 'power3.out'})
    },
    onLeaveBack: () => delete nav.dataset.scrolled,
  })
}

if (!reduce) {
  /* Headlines: words rise out of their lines. Hero headlines play on load, the rest on scroll. */
  document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
    const words = splitWords(el)
    const onLoad = el.dataset.split === 'load'
    gsap.from(words, {
      yPercent: 115,
      rotate: 4,
      duration: 1.1,
      ease: 'expo.out',
      stagger: 0.045,
      delay: onLoad ? 0.15 : 0,
      scrollTrigger: onLoad ? undefined : {trigger: el, start: 'top 85%', once: true},
    })
  })

  /* Hero: copy and collage enter together. */
  const hero = document.querySelector<HTMLElement>('[data-hero]')
  if (hero) {
    const tl = gsap.timeline({defaults: {ease: 'expo.out'}, delay: 0.35})
    tl.from(hero.querySelectorAll('[data-hero-fade]'), {y: 30, opacity: 0, duration: 1.1, stagger: 0.1})
      .from(hero.querySelectorAll('[data-hero-img]'), {clipPath: 'inset(100% 0% 0% 0% round 2rem)', scale: 1.15, duration: 1.4, stagger: 0.15}, 0.1)
      .from(hero.querySelectorAll('[data-hero-chip]'), {y: 30, opacity: 0, scale: 0.8, duration: 0.9, stagger: 0.12, ease: 'back.out(1.7)'}, 0.6)
      // The highlighted headline word is wiped in like a marker stroke.
      .from(hero.querySelectorAll('[data-hero-mark]'), {clipPath: 'inset(0% 100% 0% 0% round 0.9rem)', duration: 1, ease: 'expo.out'}, 0.9)
    // Glow follows the pointer.
    const glow = hero.querySelector<HTMLElement>('[data-hero-glow]')
    if (glow && finePointer) {
      const xTo = gsap.quickTo(glow, 'x', {duration: 1.2, ease: 'power3'})
      const yTo = gsap.quickTo(glow, 'y', {duration: 1.2, ease: 'power3'})
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect()
        xTo((e.clientX - r.left - r.width / 2) * 0.35)
        yTo((e.clientY - r.top - r.height / 2) * 0.35)
      })
    }
  }

  /* Check marks pop in one after another when a table scrolls into view. */
  document.querySelectorAll<HTMLElement>('[data-pop-group]').forEach((group) => {
    gsap.from(group.querySelectorAll('[data-pop]'), {
      scale: 0,
      duration: 0.6,
      ease: 'back.out(2.2)',
      stagger: 0.1,
      scrollTrigger: {trigger: group, start: 'top 70%', once: true},
    })
  })

  /* Parallax: elements drift at their own speed while scrolling. */
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    const speed = parseFloat(el.dataset.parallax || '0.15')
    gsap.fromTo(
      el,
      {yPercent: -speed * 50},
      {yPercent: speed * 50, ease: 'none', scrollTrigger: {trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true}},
    )
  })

  /* Decorative rings: they travel against the scroll and swell a little as their section passes.
     The ring itself keeps its CSS drift (a wrapper takes the GSAP transform so the two never fight). */
  document.querySelectorAll<HTMLElement>('[data-ring]').forEach((el) => {
    const speed = parseFloat(el.dataset.ring || '0.2')
    gsap.fromTo(
      el,
      {yPercent: -speed * 50, scale: 0.88},
      {
        yPercent: speed * 50,
        scale: 1.12,
        ease: 'none',
        scrollTrigger: {trigger: el.closest('section') ?? el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: 0.8},
      },
    )
  })

  /* Card groups: cards rise into place, staggered (no 3D rotation). */
  document.querySelectorAll<HTMLElement>('[data-stagger]').forEach((group) => {
    const items = group.querySelectorAll(':scope > *')
    gsap.from(items, {
      y: 80,
      opacity: 0,
      duration: 1.1,
      ease: 'expo.out',
      stagger: 0.08,
      scrollTrigger: {trigger: group, start: 'top 82%', once: true},
    })
  })

  /* Simple reveals. */
  /* Section heads: a short, soft fade up. */
  gsap.utils.toArray<HTMLElement>('[data-fade]').forEach((el) => {
    gsap.from(el, {y: 16, opacity: 0, duration: 0.8, ease: 'power2.out', scrollTrigger: {trigger: el, start: 'top 90%', once: true}})
  })

  gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
    gsap.from(el, {y: 16, opacity: 0, duration: 0.8, ease: 'power2.out', scrollTrigger: {trigger: el, start: 'top 90%', once: true}})
  })

  /* Statement text: each word lights up as you read down. */
  document.querySelectorAll<HTMLElement>('[data-fill]').forEach((block) => {
    // data-fill on a heading or paragraph fills that element; on a wrapper it fills the paragraphs inside.
    const targets = block.matches('p, h1, h2, h3') ? [block] : Array.from(block.querySelectorAll<HTMLElement>('p'))
    targets.forEach((p) => {
      const words = splitWords(p)
      gsap.fromTo(
        words,
        {opacity: 0.14},
        {opacity: 1, ease: 'none', stagger: 0.05, scrollTrigger: {trigger: p, start: 'top 85%', end: 'bottom 55%', scrub: true}},
      )
    })
  })

  /* Marquee: endless rows whose speed and slant follow scroll velocity. */
  document.querySelectorAll<HTMLElement>('[data-marquee]').forEach((row) => {
    const dir = row.dataset.marquee === 'right' ? 1 : -1
    const tween = gsap.fromTo(
      row,
      {xPercent: dir === -1 ? 0 : -50},
      {xPercent: dir === -1 ? -50 : 0, duration: 38, ease: 'none', repeat: -1},
    )
    const skewTo = gsap.quickTo(row, 'skewX', {duration: 0.6, ease: 'power3'})
    ScrollTrigger.create({
      trigger: row,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        const v = self.getVelocity()
        gsap.to(tween, {timeScale: 1 + Math.min(Math.abs(v) / 300, 6), duration: 0.3, overwrite: true})
        gsap.to(tween, {timeScale: 1, duration: 1.2, delay: 0.3, overwrite: false})
        skewTo(gsap.utils.clamp(-12, 12, (v / 120) * -dir))
      },
    })
  })

  /* Horizontal track: the section pins and its cards slide sideways (desktop only). */
  const mm = gsap.matchMedia()
  mm.add('(min-width: 1024px)', () => {
    document.querySelectorAll<HTMLElement>('[data-hscroll]').forEach((section) => {
      const track = section.querySelector<HTMLElement>('[data-hscroll-track]')
      if (!track) return
      const distance = () => track.scrollWidth - track.clientWidth
      if (distance() <= 0) return
      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {trigger: section, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true},
      })
      track.querySelectorAll<HTMLElement>('[data-hscroll-img]').forEach((img) => {
        gsap.fromTo(img, {xPercent: -8}, {xPercent: 8, ease: 'none', scrollTrigger: {trigger: section, start: 'top top', end: () => `+=${distance()}`, scrub: true}})
      })
    })
  })

  /* Process line draws, and each step lights up as it is reached. */
  document.querySelectorAll<HTMLElement>('[data-steps]').forEach((list) => {
    const line = list.querySelector('[data-steps-line]')
    if (line) gsap.fromTo(line, {scaleY: 0}, {scaleY: 1, ease: 'none', transformOrigin: 'top', scrollTrigger: {trigger: list, start: 'top 70%', end: 'bottom 60%', scrub: true}})
    list.querySelectorAll<HTMLElement>('[data-step]').forEach((step) => {
      ScrollTrigger.create({trigger: step, start: 'top 65%', onEnter: () => (step.dataset.active = '1'), onLeaveBack: () => delete step.dataset.active})
    })
  })

  /* Table rows slide in one after another. */
  document.querySelectorAll<HTMLElement>('[data-rows]').forEach((table) => {
    gsap.from(table.querySelectorAll('tbody tr, [data-row]'), {
      x: -30,
      opacity: 0,
      duration: 0.8,
      ease: 'expo.out',
      stagger: 0.07,
      scrollTrigger: {trigger: table, start: 'top 80%', once: true},
    })
  })

  /* Count-up numbers. */
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const match = el.textContent?.match(/^(\D*)([\d.,]+)(.*)$/)
    if (!match) return
    const [, pre, num, post] = match
    const value = parseFloat(num.replace(/,/g, ''))
    const obj = {v: 0}
    gsap.to(obj, {
      v: value,
      duration: 1.8,
      ease: 'power3.out',
      scrollTrigger: {trigger: el, start: 'top 85%', once: true},
      onUpdate: () => (el.textContent = `${pre}${Math.round(obj.v).toLocaleString('en-US')}${post}`),
    })
  })

  /* Magnetic buttons pull toward the pointer. */
  if (finePointer) {
    document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', {duration: 0.6, ease: 'elastic.out(1, 0.4)'})
      const yTo = gsap.quickTo(el, 'y', {duration: 0.6, ease: 'elastic.out(1, 0.4)'})
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect()
        xTo((e.clientX - r.left - r.width / 2) * 0.3)
        yTo((e.clientY - r.top - r.height / 2) * 0.4)
      })
      el.addEventListener('pointerleave', () => {
        xTo(0)
        yTo(0)
      })
    })

    /* Cards tilt slightly toward the pointer. */
    document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
      const rx = gsap.quickTo(el, 'rotateX', {duration: 0.5, ease: 'power3'})
      const ry = gsap.quickTo(el, 'rotateY', {duration: 0.5, ease: 'power3'})
      gsap.set(el, {transformPerspective: 1000})
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect()
        ry(((e.clientX - r.left) / r.width - 0.5) * 8)
        rx(-((e.clientY - r.top) / r.height - 0.5) * 8)
      })
      el.addEventListener('pointerleave', () => {
        rx(0)
        ry(0)
      })
    })
  }
}

/* Spotlight position for cards (runs even with reduced motion: it is a hover state, not motion). */
document.querySelectorAll<HTMLElement>('.spot').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
  })
})

/* FAQ: open and close smoothly. */
document.querySelectorAll<HTMLDetailsElement>('details[data-accordion]').forEach((d) => {
  const summary = d.querySelector('summary')
  const body = d.querySelector<HTMLElement>('[data-accordion-body]')
  if (!summary || !body || reduce) return
  summary.addEventListener('click', (e) => {
    e.preventDefault()
    if (d.open) {
      gsap.to(body, {height: 0, opacity: 0, duration: 0.45, ease: 'power3.inOut', onComplete: () => d.removeAttribute('open')})
    } else {
      d.setAttribute('open', '')
      gsap.fromTo(body, {height: 0, opacity: 0}, {height: 'auto', opacity: 1, duration: 0.55, ease: 'power3.out'})
    }
  })
})

window.addEventListener('load', () => ScrollTrigger.refresh())
