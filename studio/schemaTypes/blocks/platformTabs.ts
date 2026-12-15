import {defineArrayMember, defineField, defineType} from 'sanity'
import {ICONS} from '../objects/icon'

// Tabs: a list of platforms on the left, the active one explained on the right. All text stays in the page for crawlers.
export const platformTabs = defineType({
  name: 'platformTabs',
  title: 'Tabs',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Label above heading', type: 'string'}),
    defineField({name: 'heading', title: 'H2', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 4}),
    defineField({
      name: 'tabs',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'tab',
          fields: [
            defineField({name: 'label', description: 'Short name on the tab, e.g. "ChatGPT".', type: 'string'}),
            defineField({name: 'title', title: 'H3', type: 'string'}),
            defineField({name: 'text', type: 'text', rows: 8}),
            defineField({name: 'icon', type: 'string', options: {list: ICONS}}),
          ],
          preview: {select: {title: 'label', subtitle: 'title'}},
        }),
      ],
      validation: (rule) => rule.min(2).max(6),
    }),
  ],
  preview: {
    select: {title: 'heading', tabs: 'tabs'},
    prepare: ({title, tabs}) => ({title: title || 'Untitled', subtitle: `Tabs · ${tabs?.length ?? 0}`}),
  },
})
