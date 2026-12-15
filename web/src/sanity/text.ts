// Helpers shared by the blog article page and its headings, so the table of contents and the heading ids always match.
export const blockText = (block: any): string =>
  (block?.children ?? [])
    .map((c: any) => c?.text ?? '')
    .join('')
    .trim()

export const slugify = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
