import {defineField, defineType} from 'sanity'

// The lead form. Buttons that link to "#audit-form" scroll here.
export const auditForm = defineType({
  name: 'auditForm',
  title: 'Audit form',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', description: 'Short label shown above the H2, e.g. "Our services". Leave empty to hide.', type: 'string'}),
    defineField({name: 'heading', title: 'H2', type: 'string'}),
    defineField({name: 'text', type: 'text', rows: 4}),
    defineField({
      name: 'image',
      description: 'Optional photo shown next to the form.',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alt text', type: 'string'})],
    }),
    defineField({name: 'circles', title: 'Decorative circle', type: 'boolean', initialValue: true}),
    defineField({name: 'buttonLabel', type: 'string', initialValue: 'Get My Free Audit'}),
    defineField({
      name: 'microcopy',
      title: 'Text under the button',
      type: 'string',
      initialValue: 'We’ll get back to you within one business day.',
    }),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Audit form', subtitle: 'Audit form (#audit-form)'}),
  },
})
