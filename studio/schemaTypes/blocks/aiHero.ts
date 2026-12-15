import {defineArrayMember, defineField, defineType} from 'sanity'

// Opener for AI-related pages: H1, text, buttons and an animated 3D "citation network" (three.js) beside them.
export const aiHero = defineType({
  name: 'aiHero',
  title: 'AI hero (3D network)',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', type: 'string'}),
    defineField({name: 'heading', title: 'H1', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'text', type: 'text', rows: 6}),
    defineField({name: 'primaryCta', title: 'Primary button', type: 'link'}),
    defineField({name: 'secondaryCta', title: 'Secondary button (outline)', type: 'link'}),
    defineField({name: 'note', title: 'Note under the buttons', description: 'One short line. Hidden while empty.', type: 'string'}),
    defineField({
      name: 'chips',
      title: 'Engines',
      description: 'Names shown as small pills under the copy, e.g. ChatGPT, Google AI Overviews, Gemini.',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      validation: (rule) => rule.max(6),
    }),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Untitled', subtitle: 'AI hero (3D network)'}),
  },
})
