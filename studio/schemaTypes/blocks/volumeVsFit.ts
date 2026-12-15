import {defineField, defineType} from 'sanity'

// Two cards side by side: a big cloud of low-intent searches vs a few right companies (dots appear, counters tick up; anime.js).
export const volumeVsFit = defineType({
  name: 'volumeVsFit',
  title: 'Volume vs fit (two dot fields)',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', type: 'string'}),
    defineField({name: 'heading', title: 'H2', type: 'string'}),
    defineField({name: 'intro', title: 'Intro (above the cards)', type: 'text', rows: 5}),
    defineField({name: 'volumeLabel', title: 'Left card: label', type: 'string', initialValue: 'Volume-first keyword'}),
    defineField({name: 'volumeValue', title: 'Left card: figure', description: 'Digits are counted up, e.g. 8,000', type: 'string', initialValue: '8,000'}),
    defineField({name: 'volumeNote', title: 'Left card: caption', type: 'string', initialValue: 'searches a month, mostly students, competitors and people who will never buy'}),
    defineField({name: 'fitLabel', title: 'Right card: label', type: 'string', initialValue: 'Right-company keyword'}),
    defineField({name: 'fitValue', title: 'Right card: figure', type: 'string', initialValue: '40'}),
    defineField({name: 'fitNote', title: 'Right card: caption', type: 'string', initialValue: 'searches a month, all of them companies that could buy: a quarter of your pipeline'}),
    defineField({name: 'closing', title: 'Text under the cards', type: 'text', rows: 6}),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Untitled', subtitle: 'Volume vs fit (two dot fields)'}),
  },
})
