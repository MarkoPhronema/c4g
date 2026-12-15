import {defineArrayMember, defineField, defineType} from 'sanity'

// Heading on the left (sticky), numbered editorial rows on the right.
export const featureRows = defineType({
  name: 'featureRows',
  title: 'Numbered rows',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', type: 'string'}),
    defineField({name: 'heading', title: 'H2', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 5}),
    defineField({
      name: 'rows',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'row',
          fields: [
            defineField({name: 'title', title: 'H3', type: 'string'}),
            defineField({name: 'text', type: 'text', rows: 6}),
            defineField({name: 'link', title: 'Optional link', type: 'link'}),
          ],
          preview: {select: {title: 'title', subtitle: 'text'}},
        }),
      ],
    }),
  ],
  preview: {
    select: {title: 'heading', rows: 'rows'},
    prepare: ({title, rows}) => ({title: title || 'Untitled', subtitle: `Numbered rows · ${rows?.length ?? 0}`}),
  },
})
