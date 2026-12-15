import {defineArrayMember, defineField, defineType} from 'sanity'

// Copy on the left; on the right a board where URLs fly into Keep / Merge / Remove columns (anime.js).
export const urlTriage = defineType({
  name: 'urlTriage',
  title: 'URL sorting board',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', type: 'string'}),
    defineField({name: 'heading', title: 'H2', type: 'string'}),
    defineField({name: 'body', type: 'array', of: [defineArrayMember({type: 'block', styles: [{title: 'Normal', value: 'normal'}]})]}),
    defineField({name: 'boardTitle', title: 'Board title', type: 'string'}),
    defineField({
      name: 'groups',
      title: 'Columns (2–3)',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'group',
          fields: [
            defineField({name: 'label', type: 'string'}),
            defineField({
              name: 'tone',
              type: 'string',
              options: {list: [{title: 'Keep (orange)', value: 'keep'}, {title: 'Merge (outline)', value: 'merge'}, {title: 'Remove (grey, struck)', value: 'remove'}], layout: 'radio'},
              initialValue: 'keep',
            }),
            defineField({name: 'note', title: 'One line under the column title', type: 'string'}),
            defineField({
              name: 'urls',
              title: 'URLs',
              description: 'For merges write "old-url → new-url".',
              type: 'array',
              of: [defineArrayMember({type: 'string'})],
              validation: (rule) => rule.max(6),
            }),
          ],
          preview: {select: {title: 'label', subtitle: 'tone'}},
        }),
      ],
      validation: (rule) => rule.max(3),
    }),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Untitled', subtitle: 'URL sorting board'}),
  },
})
