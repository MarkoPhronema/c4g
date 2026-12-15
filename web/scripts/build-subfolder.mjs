// Build for a subfolder deploy, e.g. https://clicks4grow.com/new/
//   npm run build:new            -> base "/new"
//   node scripts/build-subfolder.mjs /staging
// 1) astro build with base set (fixes /_astro assets, CSS, JS)
// 2) prefix root-relative links in the HTML (href="/seo-services/" -> href="/new/seo-services/"),
//    including links that come from Sanity content.
import {spawnSync} from 'node:child_process'
import {readdirSync, readFileSync, writeFileSync, statSync} from 'node:fs'
import {join} from 'node:path'

const base = '/' + (process.argv[2] ?? '/new').replace(/^\/+|\/+$/g, '')
const name = base.slice(1)

const build = spawnSync('npx', ['astro', 'build'], {
  stdio: 'inherit',
  shell: true,
  env: {...process.env, SITE_BASE: base},
})
if (build.status !== 0) process.exit(build.status ?? 1)

const attr = new RegExp(`(\\s(?:href|src|action|poster|content)=")/(?!/|${name}/|${name}")`, 'g')
const srcset = new RegExp(`(\\ssrcset=")([^"]*)"`, 'g')
let files = 0

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) walk(path)
    else if (path.endsWith('.html')) {
      const html = readFileSync(path, 'utf8')
      const out = html
        .replace(attr, `$1${base}/`)
        .replace(srcset, (_m, a, list) => `${a}${list.replace(new RegExp(`(^|,\\s*)/(?!/|${name}/)`, 'g'), `$1${base}/`)}"`)
      if (out !== html) {
        writeFileSync(path, out)
        files++
      }
    }
  }
}
walk('dist')
console.log(`Prefixed links with ${base} in ${files} HTML files. Upload the contents of dist/ to the ${base}/ folder.`)
