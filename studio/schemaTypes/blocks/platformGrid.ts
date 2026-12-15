import {defineArrayMember, defineField, defineType} from 'sanity'
import {ICONS} from '../objects/icon'

export const platformGrid = defineType({
  name: 'platformGrid',
  title: 'Platform grid',
  type: 'object',
  description: 'A compact row of the channels or platforms you work in. Separates "channels" from "services".',
  fields: [
    defineField({name: 'heading', title: 'Short label', description: 'Small line above the row, e.g. "Platforms we manage".', type: 'string'}),
    defineField({
      name: 'items',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'platform',
          fields: [
            defineField({name: 'name', type: 'string'}),
            defineField({name: 'note', title: 'Short description', type: 'string'}),
            defineField({name: 'icon', type: 'string', options: {list: ICONS}}),
          ],
          preview: {select: {title: 'name', subtitle: 'note'}},
        }),
      ],
      validation: (rule) => rule.min(2).max(6),
    }),
  ],
  preview: {
    select: {title: 'heading', items: 'items'},
    prepare: ({title, items}) => ({title: title || 'Platforms', subtitle: `Platform grid · ${items?.length ?? 0}`}),
  },
})
