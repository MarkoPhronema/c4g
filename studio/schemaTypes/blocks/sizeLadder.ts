import {defineArrayMember, defineField, defineType} from 'sanity'

// Three cards as a staircase (small → growing → enterprise), each with a network that gets bigger and draws itself (anime.js).
export const sizeLadder = defineType({
  name: 'sizeLadder',
  title: 'Size staircase (3 tiers)',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', type: 'string'}),
    defineField({name: 'heading', title: 'H2', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 4}),
    defineField({
      name: 'tiers',
      title: 'Tiers (exactly 3, smallest first)',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'tier',
          fields: [
            defineField({name: 'tag', title: 'Small label', type: 'string'}),
            defineField({name: 'title', title: 'H3', type: 'string'}),
            defineField({name: 'text', type: 'text', rows: 6}),
          ],
          preview: {select: {title: 'title', subtitle: 'tag'}},
        }),
      ],
      validation: (rule) => rule.max(3),
    }),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Untitled', subtitle: 'Size staircase'}),
  },
})
