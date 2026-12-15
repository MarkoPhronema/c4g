import {defineArrayMember, defineField, defineType} from 'sanity'

export const marquee = defineType({
  name: 'marquee',
  title: 'Marquee',
  type: 'object',
  description: 'Two rows of large outline text that slide in opposite directions as you scroll. Use once per page.',
  fields: [
    defineField({
      name: 'items',
      description: 'Short words or phrases, e.g. service names.',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      validation: (rule) => rule.min(2),
    }),
  ],
  preview: {
    select: {items: 'items'},
    prepare: ({items}) => ({title: (items ?? []).join(', ') || 'Marquee', subtitle: 'Marquee'}),
  },
})
