import type { BlogState } from '../types'
import { SITE } from '../config'
import { categoryById, publishedPosts } from './store'
import { effectiveDescription, postUrl } from './seo'

const esc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

export function buildSitemap(state: BlogState): string {
  const posts = publishedPosts(state).filter((p) => !p.seo.noIndex)
  const urls: { loc: string; lastmod?: string }[] = [
    { loc: SITE.url + '/', lastmod: posts[0]?.updatedAt },
    ...state.categories.map((c) => ({ loc: `${SITE.url}/category/${c.slug}` })),
    ...posts.map((p) => ({ loc: postUrl(p), lastmod: p.updatedAt })),
  ]
  const body = urls
    .map((u) => `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod.slice(0, 10)}</lastmod>` : ''}</url>`)
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
}

export function buildRss(state: BlogState): string {
  const items = publishedPosts(state)
    .slice(0, 20)
    .map((p) => {
      const cat = categoryById(state, p.categoryId)
      return [
        '  <item>',
        `    <title>${esc(p.title)}</title>`,
        `    <link>${postUrl(p)}</link>`,
        `    <guid isPermaLink="true">${postUrl(p)}</guid>`,
        `    <pubDate>${new Date(p.publishedAt ?? p.updatedAt).toUTCString()}</pubDate>`,
        `    <description>${esc(effectiveDescription(p))}</description>`,
        cat ? `    <category>${esc(cat.name)}</category>` : '',
        '  </item>',
      ]
        .filter(Boolean)
        .join('\n')
    })
    .join('\n')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '<channel>',
    `  <title>${esc(SITE.name)}</title>`,
    `  <link>${SITE.url}</link>`,
    `  <description>${esc(SITE.description)}</description>`,
    '  <language>en</language>',
    `  <atom:link href="${SITE.url}/rss.xml" rel="self" type="application/rss+xml" />`,
    items,
    '</channel>',
    '</rss>',
    '',
  ].join('\n')
}
