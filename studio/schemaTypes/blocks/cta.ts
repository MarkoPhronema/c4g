import {defineField, defineType} from 'sanity'

export const cta = defineType({
  name: 'cta',
  title: 'Call to action',
  type: 'object',
  fields: [
    defineField({name: 'text', title: 'Lead-in text (optional)', type: 'string'}),
    defineField({name: 'button', type: 'link'}),
    defineField({
      name: 'image',
      description: 'Optional photo for the animated panel (button-only call to action). Without one, a generated dark texture is used.',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alt text', type: 'string'})],
    }),
    defineField({
      name: 'style',
      type: 'string',
      options: {
        list: [
          {title: 'Primary button', value: 'primary'},
          {title: 'Secondary button', value: 'secondary'},
          {title: 'Text link', value: 'text'},
        ],
        layout: 'radio',
      },
      initialValue: 'primary',
    }),
  ],
  preview: {
    select: {title: 'button.label', subtitle: 'text'},
    prepare: ({title, subtitle}) => ({title: title || 'Button', subtitle: subtitle || 'Call to action'}),
  },
})
