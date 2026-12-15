import {defineArrayMember, defineField, defineType} from 'sanity'

const side = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: 'object',
    fields: [
      defineField({name: 'tag', title: 'Tag', description: 'Short label, e.g. "GEO".', type: 'string'}),
      defineField({name: 'perspective', title: 'Small text next to the tag', description: 'e.g. "The model\'s side".', type: 'string'}),
      defineField({name: 'heading', title: 'H2', type: 'string'}),
      defineField({name: 'body', type: 'array', of: [defineArrayMember({type: 'block', styles: [{title: 'Normal', value: 'normal'}]})]}),
    ],
  })

// Two views of the same practice side by side, then a dark band that explains how they relate.
export const versus = defineType({
  name: 'versus',
  title: 'Two sides + summary',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above', type: 'string'}),
    side('left', 'Left side'),
    side('right', 'Right side'),
    defineField({name: 'bridgeHeading', title: 'Summary band H2', type: 'string'}),
    defineField({name: 'bridgeText', title: 'Summary band text', type: 'text', rows: 6}),
  ],
  preview: {
    select: {left: 'left.tag', right: 'right.tag'},
    prepare: ({left, right}) => ({title: `${left || '?'} vs ${right || '?'}`, subtitle: 'Two sides + summary'}),
  },
})
