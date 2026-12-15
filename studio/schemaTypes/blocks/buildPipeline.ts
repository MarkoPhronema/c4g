import {defineArrayMember, defineField, defineType} from 'sanity'

// Up to four stages on an animated route: a light travels along it and switches each stop on (anime.js).
export const buildPipeline = defineType({
  name: 'buildPipeline',
  title: 'Process route (animated)',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', type: 'string'}),
    defineField({name: 'heading', title: 'H2', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 4}),
    defineField({
      name: 'stages',
      title: 'Stages (3–4)',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'stage',
          fields: [
            defineField({name: 'tag', title: 'Small label', type: 'string'}),
            defineField({name: 'title', title: 'H3', type: 'string'}),
            defineField({name: 'text', type: 'text', rows: 6}),
          ],
          preview: {select: {title: 'title', subtitle: 'tag'}},
        }),
      ],
      validation: (rule) => rule.max(4),
    }),
  ],
  preview: {
    select: {title: 'heading', stages: 'stages'},
    prepare: ({title, stages}) => ({title: title || 'Untitled', subtitle: `Process route · ${stages?.length ?? 0}`}),
  },
})
