import {defineArrayMember, defineField, defineType} from 'sanity'

// Copy + link on the left, an ink card on the right: CRM stages as stacked bars, split into
// "started by search", "assisted by search" and "other channels" (bars grow in sequence; anime.js).
export const pipelineAttribution = defineType({
  name: 'pipelineAttribution',
  title: 'Pipeline by CRM stage',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', type: 'string'}),
    defineField({name: 'heading', title: 'Heading (renders as H3)', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 8}),
    defineField({name: 'link', title: 'Optional link', type: 'link'}),
    defineField({name: 'chartTitle', title: 'Card title', type: 'string', initialValue: 'Pipeline by CRM stage (illustrative)'}),
    defineField({
      name: 'stages',
      title: 'CRM stages (3–5, first = widest)',
      description: 'Numbers are deals or opportunities at that stage. Illustrative unless they come from a real, anonymised case.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'pipelineStage',
          fields: [
            defineField({name: 'label', type: 'string'}),
            defineField({name: 'started', title: 'Started by search', type: 'number'}),
            defineField({name: 'assisted', title: 'Assisted by search', type: 'number'}),
            defineField({name: 'other', title: 'Other channels', type: 'number'}),
          ],
          preview: {select: {title: 'label', a: 'started', b: 'assisted', c: 'other'}, prepare: ({title, a, b, c}) => ({title, subtitle: `${a} started · ${b} assisted · ${c} other`})},
        }),
      ],
      validation: (rule) => rule.max(5),
    }),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Untitled', subtitle: 'Pipeline by CRM stage'}),
  },
})
