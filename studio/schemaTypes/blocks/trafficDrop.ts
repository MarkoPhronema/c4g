import {defineArrayMember, defineField, defineType} from 'sanity'

// Copy + three numbered causes on the left, an ink card with a self-drawing traffic chart (anime.js) on the right.
export const trafficDrop = defineType({
  name: 'trafficDrop',
  title: 'Traffic chart with causes',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', type: 'string'}),
    defineField({name: 'heading', title: 'H2', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 6}),
    defineField({
      name: 'causes',
      title: 'Causes (1–3)',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'cause',
          fields: [defineField({name: 'title', type: 'string'}), defineField({name: 'text', type: 'text', rows: 4})],
          preview: {select: {title: 'title', subtitle: 'text'}},
        }),
      ],
      validation: (rule) => rule.max(3),
    }),
    defineField({name: 'link', title: 'Link under the causes', type: 'link'}),
    defineField({name: 'chartTitle', title: 'Chart title', type: 'string'}),
    defineField({name: 'dropLabel', title: 'Caption under the big "−40%"', type: 'string'}),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Untitled', subtitle: 'Traffic chart with causes'}),
  },
})
