import {defineField, defineType} from 'sanity'

// A button or link: either an internal page, or a raw href (anchor like "#audit-form", or an external URL).
export const link = defineType({
  name: 'link',
  title: 'Link',
  type: 'object',
  fields: [
    defineField({name: 'label', type: 'string'}),
    defineField({
      name: 'page',
      title: 'Internal page',
      type: 'reference',
      to: [{type: 'page'}],
      description: 'Use this for links to pages on the site.',
    }),
    defineField({
      name: 'href',
      title: 'URL or anchor',
      type: 'string',
      description: 'Used when no internal page is set, e.g. "#audit-form" or "https://…".',
    }),
  ],
})
