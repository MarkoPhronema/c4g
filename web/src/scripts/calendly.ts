// Calendly popup for every primary CTA.
// Any link that points to #audit-form (the old scroll-to-form CTAs) or carries [data-calendly]
// opens the booking popup instead. Without JS the link still scrolls to the form.
const CALENDLY_URL =
  'https://calendly.com/clicks4grow/30min?hide_gdpr_banner=1&primary_color=f87d0d&text_color=101828'
const SELECTOR = 'a[href*="#audit-form"], [data-calendly]'

type CalendlyWindow = Window & {Calendly?: {initPopupWidget: (opts: {url: string}) => void}}

let loading: Promise<void> | null = null

function load(): Promise<void> {
  if (loading) return loading
  loading = new Promise((resolve, reject) => {
    const css = document.createElement('link')
    css.rel = 'stylesheet'
    css.href = 'https://assets.calendly.com/assets/external/widget.css'
    document.head.appendChild(css)

    const script = document.createElement('script')
    script.src = 'https://assets.calendly.com/assets/external/widget.js'
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      loading = null
      reject(new Error('Calendly failed to load'))
    }
    document.head.appendChild(script)
  })
  return loading
}

// Warm up the widget as soon as someone shows interest in a CTA, so the popup opens instantly.
const warm = (event: Event) => {
  if ((event.target as Element | null)?.closest?.(SELECTOR)) {
    load().catch(() => {})
    document.removeEventListener('pointerover', warm)
    document.removeEventListener('focusin', warm)
  }
}
document.addEventListener('pointerover', warm)
document.addEventListener('focusin', warm)

document.addEventListener(
  'click',
  (event) => {
  const e = event as MouseEvent
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const link = (e.target as Element | null)?.closest?.(SELECTOR)
  if (!link) return
  // Capture phase + stop: motion.ts binds its own smooth-scroll handler directly on these links.
  e.preventDefault()
  e.stopImmediatePropagation()
  load()
    .then(() => (window as CalendlyWindow).Calendly?.initPopupWidget({url: CALENDLY_URL}))
    .catch(() => {
      window.open(CALENDLY_URL.split('?')[0], '_blank', 'noopener')
    })
  },
  true,
)
