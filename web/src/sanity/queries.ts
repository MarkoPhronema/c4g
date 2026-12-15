import {defineQuery} from 'groq'

// A page's URL path without slashes: "" for home, "seo-services/local-seo" for a child page.
// Kept as a GROQ fragment so every query computes it the same way.
const PATH = `select(
  slug.current == "home" => "",
  defined(parent) => parent->slug.current + "/" + slug.current,
  slug.current
)`

// Resolves a `link` object to {label, href}: an internal page becomes its URL path.
const LINK = `{
  label,
  "href": coalesce(
    page->{
      "path": select(
        slug.current == "home" => "/",
        defined(parent) => "/" + parent->slug.current + "/" + slug.current + "/",
        "/" + slug.current + "/"
      )
    }.path,
    href
  )
}`

// Images keep their asset reference (for the URL builder) and add the blurred placeholder.
const IMG = `{ ..., "lqip": asset->metadata.lqip }`

const SECTIONS = `sections[]{
  ...,
  _type == "hero" => { ..., images[]${IMG}, primaryCta${LINK}, secondaryCta${LINK} },
  _type == "cardGrid" => { ..., cards[]{ ..., image${IMG}, link${LINK} } },
  _type == "cta" => { ..., button${LINK}, image${IMG} },
  _type == "comparisonTable" => { ..., button${LINK} },
  _type == "auditForm" => { ..., image${IMG} }
}`

export const NAV_QUERY = defineQuery(
  `*[_type == "page" && defined(slug.current) && !defined(parent) && slug.current != "home"] | order(title asc){
    _id, title, "path": ${PATH},
    "children": *[_type == "page" && references(^._id) && defined(slug.current)] | order(title asc){ _id, title, "path": ${PATH} }
  }`,
)

export const HOME_QUERY = defineQuery(
  `*[_type == "page" && slug.current == "home"][0]{ _id, title, heading, ${SECTIONS}, body, seo }`,
)

export const PAGE_PATHS_QUERY = defineQuery(
  `*[_type == "page" && defined(slug.current) && slug.current != "home"]{ "path": ${PATH} }`,
)

export const PAGE_QUERY = defineQuery(
  `*[_type == "page" && ${PATH} == $path][0]{ _id, title, heading, ${SECTIONS}, body, seo }`,
)

export const POSTS_QUERY = defineQuery(
  `*[_type == "post" && defined(slug.current)] | order(coalesce(publishedAt, _createdAt) desc){ _id, title, "slug": slug.current, publishedAt }`,
)

export const POST_SLUGS_QUERY = defineQuery(
  `*[_type == "post" && defined(slug.current)]{ "slug": slug.current }`,
)

export const POST_QUERY = defineQuery(
  `*[_type == "post" && slug.current == $slug][0]{
    _id, _updatedAt, title, heading, lead, publishedAt,
    body[]{ ..., _type == "inlineCta" => { ..., button${LINK} } },
    faq,
    cta{ heading, text, button${LINK} },
    seo
  }`,
)
