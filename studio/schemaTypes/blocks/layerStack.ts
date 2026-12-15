import {defineArrayMember, defineField, defineType} from 'sanity'

// A dark inset panel with 2–4 numbered layers along one rail. Suits a sequence where each layer depends on the one before.
export const layerStack = defineType({
  name: 'layerStack',
  title: 'Layers (dark rail)',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', type: 'string'}),
    defineField({name: 'heading', title: 'H2', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 4}),
    defineField({
      name: 'layers',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'layer',
          fields: [
            defineField({name: 'tag', title: 'Small label', description: 'e.g. "Retrieval".', type: 'string'}),
            defineField({name: 'title', title: 'H3', type: 'string'}),
            defineField({name: 'text', type: 'text', rows: 8}),
            defineField({name: 'link', title: 'Link (optional)', type: 'link'}),
          ],
          preview: {select: {title: 'title', subtitle: 'tag'}},
        }),
      ],
      validation: (rule) => rule.min(2).max(4),
    }),
  ],
  preview: {
    select: {title: 'heading', layers: 'layers'},
    prepare: ({title, layers}) => ({title: title || 'Untitled', subtitle: `Layers · ${layers?.length ?? 0}`}),
  },
})
