import {defineArrayMember, defineField, defineType} from 'sanity'

export const hero = defineType({
  name: 'hero',
  title: 'Hero',
  type: 'object',
  fields: [
    defineField({name: 'heading', title: 'H1', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'intro', type: 'text', rows: 4}),
    defineField({
      name: 'images',
      description: 'Up to three photos for the hero collage. The first one is the largest.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'image',
          options: {hotspot: true},
          fields: [defineField({name: 'alt', title: 'Alt text', type: 'string'})],
        }),
      ],
      validation: (rule) => rule.max(3),
    }),
    defineField({
      name: 'badges',
      description: 'Short labels floating over the photos, e.g. platforms you work in.',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      validation: (rule) => rule.max(4),
    }),
    defineField({name: 'primaryCta', title: 'Primary button', type: 'link'}),
    defineField({name: 'secondaryCta', title: 'Secondary button (outline)', type: 'link'}),
    defineField({name: 'introColumns', title: 'Intro in two columns', description: 'Splits the intro at blank lines into side-by-side columns on desktop. Use when the intro is long.', type: 'boolean', initialValue: false}),
    defineField({name: 'markOnNewLine', title: 'Highlighted word on a new line', description: 'Moves the highlighted word (and the text after it) to the second line of the headline on desktop.', type: 'boolean', initialValue: false}),
    defineField({name: 'note', title: 'Note under the buttons', description: 'One short line, e.g. "30-minute call, no slides, no obligation". Hidden while empty.', type: 'string'}),
    defineField({
      name: 'stats',
      title: 'Trust bar',
      description: '3–4 numbers shown under the buttons. The bar is hidden while empty.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'stat',
          fields: [
            defineField({name: 'value', type: 'string'}),
            defineField({name: 'label', type: 'string'}),
          ],
        }),
      ],
    }),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Untitled', subtitle: 'Hero'}),
  },
})
