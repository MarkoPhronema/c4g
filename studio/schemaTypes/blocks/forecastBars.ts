import {defineArrayMember, defineField, defineType} from 'sanity'

// Ink card with forecast vs actual organic revenue per collection (bars grow, counters tick) next to copy (anime.js).
export const forecastBars = defineType({
  name: 'forecastBars',
  title: 'Forecast vs actual revenue',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', type: 'string'}),
    defineField({name: 'heading', title: 'Heading (renders as H3)', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 8}),
    defineField({name: 'link', title: 'Optional link', type: 'link'}),
    defineField({name: 'chartTitle', title: 'Card title', type: 'string', initialValue: 'Organic revenue by collection'}),
    defineField({
      name: 'bars',
      title: 'Collections (3–6)',
      description: 'Numbers are in thousands (48 shows as $48k). Illustrative unless they come from a real, anonymised case.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'bar',
          fields: [
            defineField({name: 'label', type: 'string'}),
            defineField({name: 'forecast', title: 'Forecast (k)', type: 'number'}),
            defineField({name: 'actual', title: 'Actual (k)', type: 'number'}),
          ],
          preview: {select: {title: 'label', f: 'forecast', a: 'actual'}, prepare: ({title, f, a}) => ({title, subtitle: `forecast ${f} · actual ${a}`})},
        }),
      ],
      validation: (rule) => rule.max(6),
    }),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Untitled', subtitle: 'Forecast vs actual revenue'}),
  },
})
