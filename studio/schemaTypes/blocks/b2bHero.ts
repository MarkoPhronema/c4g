import {defineArrayMember, defineField, defineType} from 'sanity'

// Opener for B2B pages: copy on the left, an anime.js "small buying pool" on the right
// (a scan finds the few target accounts in a crowd, then one account opens into its buying committee).
export const b2bHero = defineType({
  name: 'b2bHero',
  title: 'B2B hero (buying pool)',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', type: 'string'}),
    defineField({name: 'heading', title: 'H1', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'text', type: 'text', rows: 6}),
    defineField({name: 'primaryCta', title: 'Primary button', type: 'link'}),
    defineField({name: 'secondaryCta', title: 'Secondary button (outline)', type: 'link'}),
    defineField({name: 'note', title: 'Line under the buttons', description: 'One short line. Hidden while empty.', type: 'string'}),
    defineField({
      name: 'stats',
      title: 'Trust bar (3–4 figures)',
      description: 'Hidden unless filled in. Both value and label are needed.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'stat',
          fields: [defineField({name: 'value', type: 'string'}), defineField({name: 'label', type: 'string'})],
          preview: {select: {title: 'value', subtitle: 'label'}},
        }),
      ],
      validation: (rule) => rule.max(4),
    }),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Untitled', subtitle: 'B2B hero (buying pool)'}),
  },
})
