import {defineArrayMember, defineField, defineType} from 'sanity'

// Copy on the left, a white card of animated bars on the right (e.g. "you appear in 9 of 40 answers, a competitor in 26").
export const metricBars = defineType({
  name: 'metricBars',
  title: 'Copy with bars',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', type: 'string'}),
    defineField({name: 'heading', title: 'H2', type: 'string'}),
    defineField({name: 'body', type: 'array', of: [defineArrayMember({type: 'block', styles: [{title: 'Normal', value: 'normal'}]})]}),
    defineField({name: 'barsTitle', title: 'Card title', type: 'string'}),
    defineField({
      name: 'bars',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'bar',
          fields: [
            defineField({name: 'label', type: 'string'}),
            defineField({name: 'value', type: 'number'}),
            defineField({name: 'total', description: 'Optional. The bar fills value ÷ total (default total: 100).', type: 'number'}),
            defineField({name: 'highlight', description: 'Orange bar. Leave off for a grey bar.', type: 'boolean', initialValue: false}),
          ],
          preview: {select: {title: 'label', value: 'value', total: 'total'}, prepare: ({title, value, total}) => ({title, subtitle: total ? `${value} / ${total}` : `${value}`})},
        }),
      ],
      validation: (rule) => rule.max(4),
    }),
    defineField({name: 'caption', title: 'Small text under the bars', type: 'string'}),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Untitled', subtitle: 'Copy with bars'}),
  },
})
