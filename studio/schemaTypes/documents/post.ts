import {defineArrayMember, defineField, defineType} from 'sanity'

// Same rule for every internal or external link in the article text.
const hrefRule = (rule: any) =>
  rule.custom((value?: string) =>
    !value || /^(\/|#|https?:\/\/|mailto:|tel:)/.test(value) ? true : 'Use a path like /seo-services/, an anchor like #audit-form, or a full https:// URL.',
  )

export const post = defineType({
  name: 'post',
  title: 'Blog post',
  type: 'document',
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'seo', title: 'SEO'},
    {name: 'planning', title: 'Planning'},
  ],
  fields: [
    defineField({name: 'title', description: 'Short title for the Studio and the blog list.', type: 'string', group: 'content', validation: (rule) => rule.required()}),
    defineField({name: 'slug', type: 'slug', group: 'content', options: {source: 'title'}, validation: (rule) => rule.required()}),
    defineField({name: 'heading', title: 'H1', description: 'The full headline on the article page.', type: 'string', group: 'content'}),
    defineField({name: 'publishedAt', type: 'datetime', group: 'content'}),
    defineField({
      name: 'lead',
      title: 'Intro (under the H1)',
      description: 'The opening paragraphs before the first H2. Plain text; a blank line starts a new paragraph.',
      type: 'text',
      rows: 8,
      group: 'content',
    }),
    defineField({
      name: 'body',
      description: 'H2 sections, top to bottom. Use H2 for sections and H3 inside them. Add a "Call to action box" where the blueprint has an inline CTA.',
      type: 'array',
      group: 'content',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [
            {title: 'Normal', value: 'normal'},
            {title: 'H2', value: 'h2'},
            {title: 'H3', value: 'h3'},
            {title: 'H4', value: 'h4'},
            {title: 'Quote', value: 'blockquote'},
          ],
          lists: [
            {title: 'Bullet', value: 'bullet'},
            {title: 'Numbered', value: 'number'},
          ],
          marks: {
            decorators: [
              {title: 'Bold', value: 'strong'},
              {title: 'Italic', value: 'em'},
            ],
            annotations: [
              {
                name: 'link',
                title: 'Link',
                type: 'object',
                fields: [defineField({name: 'href', title: 'URL or path', type: 'string', validation: hrefRule})],
              },
            ],
          },
        }),
        defineArrayMember({
          name: 'inlineCta',
          title: 'Call to action box',
          type: 'object',
          fields: [
            defineField({name: 'text', title: 'Line above the button', type: 'string'}),
            defineField({name: 'button', type: 'link'}),
          ],
          preview: {select: {title: 'text', subtitle: 'button.label'}, prepare: ({title, subtitle}) => ({title: title || 'Call to action box', subtitle})},
        }),
        defineArrayMember({
          name: 'postTable',
          title: 'Comparison table',
          type: 'object',
          description: 'First row of the table is the header. Every row needs the same number of cells.',
          fields: [
            defineField({name: 'caption', title: 'Caption (optional)', type: 'string'}),
            defineField({name: 'columns', title: 'Header cells', type: 'array', of: [defineArrayMember({type: 'string'})]}),
            defineField({
              name: 'rows',
              type: 'array',
              of: [
                defineArrayMember({
                  type: 'object',
                  name: 'tableRow',
                  fields: [defineField({name: 'cells', type: 'array', of: [defineArrayMember({type: 'string'})]})],
                  preview: {select: {cells: 'cells'}, prepare: ({cells}) => ({title: (cells ?? []).join(' | ')})},
                }),
              ],
            }),
          ],
          preview: {select: {title: 'caption', cols: 'columns'}, prepare: ({title, cols}) => ({title: title || 'Comparison table', subtitle: (cols ?? []).join(' | ')})},
        }),
      ],
    }),
    defineField({
      name: 'faq',
      title: 'FAQ',
      description: 'Shown under the article and sent to Google as FAQ markup, so the text on the page and in the markup is always identical.',
      type: 'array',
      group: 'content',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'faqItem',
          fields: [defineField({name: 'question', type: 'string'}), defineField({name: 'answer', type: 'text', rows: 5})],
          preview: {select: {title: 'question', subtitle: 'answer'}},
        }),
      ],
    }),
    defineField({
      name: 'cta',
      title: 'Closing call to action',
      description: 'Dark box at the end of the article. Hidden while the button is empty.',
      type: 'object',
      group: 'content',
      fields: [
        defineField({name: 'heading', title: 'H2', type: 'string'}),
        defineField({name: 'text', type: 'text', rows: 4}),
        defineField({name: 'button', type: 'link'}),
      ],
    }),
    defineField({name: 'seo', title: 'SEO', type: 'seo', group: 'seo'}),
    defineField({
      name: 'keywords',
      description: 'Target keywords (internal, not shown on the site).',
      type: 'array',
      group: 'planning',
      of: [defineArrayMember({type: 'string'})],
      options: {layout: 'tags'},
    }),
    defineField({name: 'blueprintUrl', title: 'Page blueprint', description: 'Link to the Google Doc with this post’s blueprint.', type: 'url', group: 'planning'}),
  ],
  preview: {
    select: {title: 'title', slug: 'slug.current'},
    prepare({title, slug}) {
      return {title, subtitle: slug ? `/blog/${slug}/` : undefined}
    },
  },
})
