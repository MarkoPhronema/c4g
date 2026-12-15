import {defineArrayMember, defineField, defineType} from 'sanity'

export const comparisonTable = defineType({
  name: 'comparisonTable',
  title: 'Comparison table',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Eyebrow (optional)', type: 'string'}),
    defineField({name: 'heading', title: 'H2 (optional)', type: 'string'}),
    defineField({
      name: 'intro',
      title: 'Text (optional)',
      description: 'Short paragraph shown beside the heading.',
      type: 'text',
      rows: 3,
    }),
    defineField({name: 'button', title: 'Button (optional)', type: 'link'}),
    defineField({
      name: 'columns',
      title: 'Column headings',
      description: 'One per compared option, e.g. "Clicks4Grow", "Other agencies".',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'highlightColumn',
      description: 'Number of the column to highlight (1 = first). Leave empty for none.',
      type: 'number',
    }),
    defineField({
      name: 'animation',
      title: 'Animation (anime.js)',
      description: 'Ticks in the highlighted column are drawn one row after another on desktop.',
      type: 'string',
      options: {list: [{title: 'None', value: 'none'}, {title: 'Ticks drawn row by row', value: 'checks'}], layout: 'radio', direction: 'horizontal'},
      initialValue: 'none',
    }),
    defineField({
      name: 'rows',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'row',
          fields: [
            defineField({name: 'label', type: 'string'}),
            defineField({
              name: 'cells',
              description: 'One value per column, in the same order.',
              type: 'array',
              of: [defineArrayMember({type: 'string'})],
            }),
          ],
          preview: {select: {title: 'label'}},
        }),
      ],
    }),
  ],
  preview: {
    select: {title: 'heading', rows: 'rows'},
    prepare: ({title, rows}) => ({
      title: title || 'Comparison table',
      subtitle: `Comparison table · ${rows?.length ?? 0} rows`,
    }),
  },
})
