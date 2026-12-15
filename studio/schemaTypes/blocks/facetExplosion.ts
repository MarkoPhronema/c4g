import {defineArrayMember, defineField, defineType} from 'sanity'

// Copy + up to three numbered decisions on the left, an ink card on the right where filters multiply URLs
// and are then sorted into index / noindex / never linked (anime.js).
export const facetExplosion = defineType({
  name: 'facetExplosion',
  title: 'Faceted navigation (URLs multiply)',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', type: 'string'}),
    defineField({name: 'heading', title: 'Heading (renders as H3)', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 6}),
    defineField({
      name: 'decisions',
      title: 'Decisions (1–3: index, noindex, never link)',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'decision',
          fields: [defineField({name: 'title', type: 'string'}), defineField({name: 'text', type: 'text', rows: 4})],
          preview: {select: {title: 'title', subtitle: 'text'}},
        }),
      ],
      validation: (rule) => rule.max(3),
    }),
    defineField({name: 'link', title: 'Link under the decisions', type: 'link'}),
    defineField({name: 'figureTitle', title: 'Card title', type: 'string', initialValue: 'One collection, three filters'}),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Untitled', subtitle: 'Faceted navigation (URLs multiply)'}),
  },
})
