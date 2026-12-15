import {defineArrayMember, defineField, defineType} from 'sanity'

// Up to six problem areas on an animated hexagon radar (anime.js) with tabs and a detail panel, plus optional related links.
export const issueRadar = defineType({
  name: 'issueRadar',
  title: 'Issue radar (6 areas)',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', type: 'string'}),
    defineField({name: 'heading', title: 'H2', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 4}),
    defineField({
      name: 'issues',
      title: 'Areas (up to 6)',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'issue',
          fields: [
            defineField({name: 'label', title: 'Short tab label', type: 'string'}),
            defineField({name: 'title', title: 'H3', type: 'string'}),
            defineField({name: 'text', type: 'text', rows: 8}),
          ],
          preview: {select: {title: 'title', subtitle: 'label'}},
        }),
      ],
      validation: (rule) => rule.max(6),
    }),
    defineField({name: 'relatedText', title: 'Line above the related links', type: 'string'}),
    defineField({name: 'related', title: 'Related links', type: 'array', of: [defineArrayMember({type: 'link'})], validation: (rule) => rule.max(4)}),
  ],
  preview: {
    select: {title: 'heading', issues: 'issues'},
    prepare: ({title, issues}) => ({title: title || 'Untitled', subtitle: `Issue radar · ${issues?.length ?? 0}`}),
  },
})
