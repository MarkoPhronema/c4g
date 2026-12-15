import {defineArrayMember, defineField, defineType} from 'sanity'
import {ICONS} from '../objects/icon'

// The Contact page opener: H1, a short text, a button, a few facts, and an interactive 3D globe (three.js) beside them.
export const contactHero = defineType({
  name: 'contactHero',
  title: 'Contact hero (3D globe)',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', type: 'string'}),
    defineField({name: 'heading', title: 'H1', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'text', type: 'text', rows: 4}),
    defineField({name: 'primaryCta', title: 'Button', type: 'link'}),
    defineField({
      name: 'items',
      title: 'Facts / contact details',
      description: 'Up to three. Add a link (e.g. mailto:hello@yourdomain.com or tel:+1…) to make a line clickable.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'detail',
          fields: [
            defineField({name: 'icon', type: 'string', options: {list: ICONS}}),
            defineField({name: 'label', type: 'string'}),
            defineField({name: 'value', type: 'string'}),
            defineField({name: 'href', title: 'Link (optional)', type: 'string'}),
          ],
          preview: {select: {title: 'label', subtitle: 'value'}},
        }),
      ],
      validation: (rule) => rule.max(3),
    }),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Contact hero', subtitle: 'Contact hero (3D globe)'}),
  },
})
