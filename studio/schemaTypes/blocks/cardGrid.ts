import {defineArrayMember, defineField, defineType} from 'sanity'
import {ICONS} from '../objects/icon'

export const cardGrid = defineType({
  name: 'cardGrid',
  title: 'Card grid',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', description: 'Short label shown above the H2, e.g. "Our services". Leave empty to hide.', type: 'string'}),
    defineField({name: 'heading', title: 'H2', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 3}),
    defineField({
      name: 'columns',
      description: 'Columns on desktop. Cards always stack on mobile.',
      type: 'number',
      options: {list: [2, 3, 4], layout: 'radio', direction: 'horizontal'},
      initialValue: 3,
    }),
    defineField({
      name: 'tone',
      description: 'Cards with links always use the light band. Cards without links are dark by default; Light shows them as an open numbered list on the light band.',
      type: 'string',
      options: {list: [{title: 'Automatic', value: 'auto'}, {title: 'Light', value: 'light'}], layout: 'radio', direction: 'horizontal'},
      initialValue: 'auto',
    }),
    defineField({name: 'circles', title: 'Decorative circles', description: 'Faint orange rings in the background of the light band.', type: 'boolean', initialValue: true}),
    defineField({
      name: 'animation',
      title: 'Animation (anime.js)',
      description: 'Icons: every icon is drawn as the section scrolls into view. Numbers: for the Light, unlinked list only. Skipped for visitors who prefer reduced motion.',
      type: 'string',
      options: {list: [{title: 'None', value: 'none'}, {title: 'Icons draw themselves', value: 'icons'}, {title: 'Numbers roll up + icons draw', value: 'numbers'}], layout: 'radio', direction: 'horizontal'},
      initialValue: 'none',
    }),
    defineField({
      name: 'cards',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'card',
          fields: [
            defineField({name: 'title', type: 'string'}),
            defineField({name: 'description', type: 'text', rows: 4}),
            defineField({name: 'icon', type: 'string', options: {list: ICONS}}),
            defineField({
              name: 'image',
              description: 'Optional photo. Shown on larger cards.',
              type: 'image',
              options: {hotspot: true},
              fields: [defineField({name: 'alt', title: 'Alt text', type: 'string'})],
            }),
            defineField({
              name: 'link',
              description: 'Optional. When set, the whole card is clickable.',
              type: 'link',
            }),
          ],
          preview: {select: {title: 'title', subtitle: 'description', media: 'image'}},
        }),
      ],
    }),
    defineField({name: 'outro', type: 'text', rows: 2}),
  ],
  preview: {
    select: {title: 'heading', cards: 'cards'},
    prepare: ({title, cards}) => ({
      title: title || 'Untitled',
      subtitle: `Card grid · ${cards?.length ?? 0} cards`,
    }),
  },
})
