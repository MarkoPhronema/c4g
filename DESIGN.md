# Clicks4Grow design system

Direction: light page, rounded ink panels, brand orange accent. Inspired by the layout language of modern SEO agency themes (inset rounded panels, centred section heads, soft grey cards), built from scratch with our own copy and photos.

## Color
- Page `#F7F8F8` (token `night`, kept for older sections), surface/white panels `#FFFFFF`, cards on white `#F7F8F8` (`raised`).
- Ink `#101828` for dark panels (hero, footer, lead card) and headings; `ink-2` `#1D2939` for the nav pill.
- Body text `#666666` (`muted`), dividers `rgb(16 24 40 / .1)`.
- Accent: brand orange `#F87D0D`. Text on orange is ink (white on this orange fails contrast).

## Type
- Schibsted Grotesk Variable for everything (Sora was dropped as too common). H1 70px/1.2, -0.02em, 600. H2 46px/1.2. H3 20px/1.4. Body 16px/1.6.
- Eyebrow: 14px, 600, uppercase, 0.08em tracking, orange dot before it.

## Shape and spacing
- Panels and cards: 20px radius. All sections are full-width bands; only the button-only CTA (Talk to a Specialist) stays an inset rounded panel. Cards have no entry or hover animation.
- Section padding 100px desktop, 80px mobile. Container 1320px.
- Buttons: 50px pill, 600 weight, text only (no arrow circle).

## Sections done (home)
- Header: full-width ink bar, 76px, no radius; white links, orange active link, orange button. Hides on scroll down, returns on scroll up.
- Hero: full-width ink band (no radius, no inset), centred badge with photo avatars, H1 with an orange chip on the word before the first comma, intro, two buttons, faint corner grids and an orange arc of light, "Platforms we manage" row (or stats when filled in).
- Marquee: removed from Home (component still exists).
- Services: white panel, centred head, 3-column grey cards (icon, title, text, divider, "Read more" with orange arrow dot). Hover turns the card ink.
- CTA with text: one centred line with a "Free" tag and an orange underlined link.
- Text section with icons: eyebrow + H2, then one card per paragraph; the first card is ink.
- Footer: ink panel.
- Business size (card grid without links): inset ink panel, eyebrow + heading left, intro right, 2-column photo cards on `ink-2` with an orange icon dot.
- Why us (plain text section): eyebrow + H2 left, body right.
- Comparison table: white rounded table; the highlighted column is ink with orange check dots. Mobile: one card per column, highlighted card ink.
- CTA with only a button: inset ink panel, "Get in touch" eyebrow, the button label as H2, orange "Contact us" button.
- FAQ: eyebrow + H2 + "Ask us directly" button left (sticky); right white rounded accordion cards, open question row turns ink, orange plus rotates to a cross.
- Audit form: white inset panel; copy, perks with orange icon dots and photo left; form on a grey rounded card with white inputs right.
- Testimonial (shown only when filled): white rounded card with orange quote icon.

## Update (Nov 17)
- Hero H1: the comma after the highlighted word is not shown; the CMS text keeps it. Heading up to 26ch, intro up to 84ch.
- Services cards: white on the warm band; hover and keyboard focus turn the card ink (200ms colour change only), arrow dot points right.
- Light bands use soft gradients instead of flat white and grey: `.bg-soft-warm` (faint orange glow, warm white to page grey) on services, Why us and the audit form; the blue variant was dropped; the CTA line, Our approach and FAQ sit on the plain page grey.
- Audit form: photo removed.
- Labels above headings now come from an optional `eyebrow` field on card grid, text section, steps, FAQ and audit form blocks (empty = hidden).
- Process steps: centred head on the warm band, one white card per step with an orange number dot (the content is a real sequence).
- Services band: two faint orange rings (large right, small bottom left) drifting slowly. Cards lift 4px and turn ink on hover.
- Comparison table: white table with a soft shadow; the highlighted column is a raised ink card that extends 20px above and below the table, logo next to its name, orange check dots. Other cells use a small grey dot. Rows tint on hover.
- Audit form: one white card on the warm band; left an ink panel (eyebrow, heading, text, perks with orange icon circles, faint drifting ring), right the form with grey inputs and a full-width button.
- Motion (all subtle, off with reduced motion): section heads fade up 16px once; hero light arc breathes slowly; buttons lift 1px on hover; background rings drift.
