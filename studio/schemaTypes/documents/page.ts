import {defineArrayMember, defineField, defineType} from 'sanity'

export const page = defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'seo', title: 'SEO'},
    {name: 'planning', title: 'Planning'},
  ],
  fields: [
    defineField({
      name: 'title',
      description: 'Page name used in navigation and in the Studio.',
      type: 'string',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      description: 'Last URL segment only, e.g. "local-seo". Use "home" for the homepage.',
      type: 'slug',
      group: 'content',
      options: {source: 'title'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'parent',
      description: 'Parent page, e.g. SEO Services for /seo-services/local-seo/.',
      type: 'reference',
      to: [{type: 'page'}],
      group: 'content',
    }),
    defineField({
      name: 'heading',
      title: 'H1',
      type: 'string',
      group: 'content',
    }),
    defineField({
      name: 'sections',
      description: 'Page sections, top to bottom. When the first section is a Hero, its H1 replaces the H1 field above.',
      type: 'pageBuilder',
      group: 'content',
    }),
    defineField({
      name: 'body',
      description: 'Simple rich text, shown after the sections. Use sections for structured pages.',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({type: 'block'})],
    }),
    defineField({
      name: 'seo',
      title: 'SEO',
      type: 'seo',
      group: 'seo',
    }),
    defineField({
      name: 'keywords',
      description: 'Target keywords (internal, not shown on the site).',
      type: 'array',
      group: 'planning',
      of: [defineArrayMember({type: 'string'})],
      options: {layout: 'tags'},
    }),
    defineField({
      name: 'blueprintUrl',
      title: 'Page blueprint',
      description: 'Link to the Google Doc with this page’s blueprint.',
      type: 'url',
      group: 'planning',
    }),
  ],
  preview: {
    select: {title: 'title', slug: 'slug.current', parentSlug: 'parent.slug.current'},
    prepare({title, slug, parentSlug}) {
      const path = slug === 'home' ? '/' : `/${parentSlug ? `${parentSlug}/` : ''}${slug ?? ''}/`
      return {title, subtitle: path}
    },
  },
})
