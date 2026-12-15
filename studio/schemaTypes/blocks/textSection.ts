import {defineArrayMember, defineField, defineType} from 'sanity'
import {ICONS} from '../objects/icon'

export const textSection = defineType({
  name: 'textSection',
  title: 'Text section',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', description: 'Short label shown above the H2, e.g. "Our services". Leave empty to hide.', type: 'string'}),
    defineField({name: 'heading', title: 'H2', type: 'string'}),
    defineField({
      name: 'icons',
      description: 'Optional icon per paragraph, in order. Shown next to each paragraph.',
      type: 'array',
      of: [defineArrayMember({type: 'string', options: {list: ICONS}})],
    }),
    defineField({name: 'fullWidth', title: 'Full-width cards', description: 'With icons: a full-width band where the cards touch each other, no gaps.', type: 'boolean', initialValue: false}),
    defineField({
      name: 'body',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [
            {title: 'Normal', value: 'normal'},
            {title: 'H3', value: 'h3'},
            {title: 'H4', value: 'h4'},
          ],
        }),
      ],
    }),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Untitled', subtitle: 'Text section'}),
  },
})
