import {defineArrayMember, defineField, defineType} from 'sanity'

export const steps = defineType({
  name: 'steps',
  title: 'Process steps',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', description: 'Short label shown above the H2, e.g. "Our services". Leave empty to hide.', type: 'string'}),
    defineField({name: 'heading', title: 'H2', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 3}),
    defineField({
      name: 'layout',
      description: 'Cards suit 3–4 steps. Timeline suits long processes: numbered vertical list on desktop, accordion on mobile.',
      type: 'string',
      options: {list: [{title: 'Cards', value: 'cards'}, {title: 'Timeline', value: 'timeline'}], layout: 'radio', direction: 'horizontal'},
      initialValue: 'cards',
    }),
    defineField({
      name: 'animation',
      title: 'Animation (anime.js)',
      description: 'Path: for the Cards layout on desktop. A line runs through the step numbers and a light travels along it.',
      type: 'string',
      options: {list: [{title: 'None', value: 'none'}, {title: 'Line + travelling light', value: 'path'}], layout: 'radio', direction: 'horizontal'},
      initialValue: 'none',
    }),
    defineField({
      name: 'items',
      title: 'Steps',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'step',
          fields: [
            defineField({name: 'title', title: 'H3', type: 'string'}),
            defineField({name: 'description', type: 'text', rows: 4}),
          ],
          preview: {select: {title: 'title', subtitle: 'description'}},
        }),
      ],
    }),
  ],
  preview: {
    select: {title: 'heading', items: 'items'},
    prepare: ({title, items}) => ({
      title: title || 'Untitled',
      subtitle: `Process steps · ${items?.length ?? 0}`,
    }),
  },
})
