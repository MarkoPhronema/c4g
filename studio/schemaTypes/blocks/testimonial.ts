import {defineField, defineType} from 'sanity'

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimonial',
  type: 'object',
  description: 'Hidden on the site until both a name and a company are filled in.',
  fields: [
    defineField({
      name: 'quote',
      type: 'text',
      rows: 3,
      description: '25–40 words works best.',
    }),
    defineField({name: 'name', type: 'string'}),
    defineField({name: 'role', type: 'string'}),
    defineField({name: 'company', type: 'string'}),
  ],
  preview: {
    select: {title: 'name', subtitle: 'company'},
    prepare: ({title, subtitle}) => ({
      title: title || 'Testimonial (empty)',
      subtitle: subtitle ? `Testimonial · ${subtitle}` : 'Testimonial',
    }),
  },
})
