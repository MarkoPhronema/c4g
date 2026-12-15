import {defineArrayMember, defineField, defineType} from 'sanity'

export const playbooks = defineType({
  name: 'playbooks',
  title: 'Two playbooks',
  type: 'object',
  description: 'Two approaches side by side (e.g. B2B and B2C). The first panel is dark, the second light; they stack on mobile.',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', type: 'string'}),
    defineField({name: 'heading', title: 'H2', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 4}),
    defineField({
      name: 'columns',
      description: 'Exactly two.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'playbook',
          fields: [
            defineField({name: 'tag', title: 'Small tag', description: 'Short label above the title, e.g. "B2B".', type: 'string'}),
            defineField({name: 'title', title: 'H3', type: 'string'}),
            defineField({name: 'text', type: 'text', rows: 8}),
          ],
          preview: {select: {title: 'title', subtitle: 'tag'}},
        }),
      ],
      validation: (rule) => rule.length(2),
    }),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Two playbooks', subtitle: 'Two playbooks'}),
  },
})
