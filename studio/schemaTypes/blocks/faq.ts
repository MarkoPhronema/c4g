import {defineArrayMember, defineField, defineType} from 'sanity'

export const faq = defineType({
  name: 'faq',
  title: 'FAQ',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', description: 'Short label shown above the H2, e.g. "Our services". Leave empty to hide.', type: 'string'}),
    defineField({name: 'heading', title: 'H2', type: 'string'}),
    defineField({
      name: 'items',
      title: 'Questions',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'faqItem',
          fields: [
            defineField({name: 'question', title: 'Question (H3)', type: 'string'}),
            defineField({name: 'answer', type: 'text', rows: 5}),
          ],
          preview: {select: {title: 'question', subtitle: 'answer'}},
        }),
      ],
    }),
  ],
  preview: {
    select: {title: 'heading', items: 'items'},
    prepare: ({title, items}) => ({
      title: title || 'FAQ',
      subtitle: `FAQ · ${items?.length ?? 0} questions`,
    }),
  },
})
