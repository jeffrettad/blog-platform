import type { Post } from '../types'
import { SITE } from '../config'
import { makeExcerpt, stripMarkdown, wordCount } from './utils'

export const TITLE_RANGE = [30, 60] as const
export const DESC_RANGE = [120, 160] as const

export const effectiveTitle = (p: Post) => p.seo.metaTitle.trim() || p.title.trim()
export const effectiveDescription = (p: Post) =>
  p.seo.metaDescription.trim() || p.excerpt.trim() || makeExcerpt(p.content, 155)
export const postUrl = (p: Pick<Post, 'slug'>) => `${SITE.url}/blog/${p.slug}`

export interface SeoCheck {
  id: string
  label: string
  status: 'good' | 'warn' | 'bad'
  hint?: string
  weight: number
}

const inRange = (n: number, [min, max]: readonly [number, number]) => n >= min && n <= max

export function analyzeSeo(post: Post): { score: number; checks: SeoCheck[] } {
  const title = effectiveTitle(post)
  const desc = effectiveDescription(post)
  const kw = post.seo.focusKeyword.trim().toLowerCase()
  const text = stripMarkdown(post.content).toLowerCase()
  const words = wordCount(post.content)
  const firstBlock = post.content.split(/\n\s*\n/).find((b) => b.trim() && !b.trim().startsWith('#')) ?? ''
  const firstPara = stripMarkdown(firstBlock).toLowerCase()
  const h2s = (post.content.match(/^##\s+/gm) ?? []).length
  const images = [...post.content.matchAll(/!\[([^\]]*)\]\([^)]*\)/g)]
  const links = (post.content.match(/(?<!!)\[[^\]]+\]\([^)]+\)/g) ?? []).length
  const occurrences = kw ? text.split(kw).length - 1 : 0
  const density = kw && words ? (occurrences * kw.split(/\s+/).length * 100) / words : 0

  const checks: SeoCheck[] = [
    {
      id: 'title-len',
      weight: 15,
      label: `SEO title length (${title.length} chars)`,
      status: inRange(title.length, TITLE_RANGE) ? 'good' : title.length ? 'warn' : 'bad',
      hint: `Aim for ${TITLE_RANGE[0]}–${TITLE_RANGE[1]} characters so it isn't truncated in search results.`,
    },
    {
      id: 'desc-len',
      weight: 15,
      label: `Meta description length (${desc.length} chars)`,
      status: inRange(desc.length, DESC_RANGE) ? 'good' : desc.length >= 50 ? 'warn' : 'bad',
      hint: `Aim for ${DESC_RANGE[0]}–${DESC_RANGE[1]} characters that summarize the post and invite a click.`,
    },
    {
      id: 'kw-set',
      weight: 10,
      label: kw ? `Focus keyword: "${kw}"` : 'No focus keyword set',
      status: kw ? 'good' : 'bad',
      hint: 'Pick the phrase you want this post to rank for.',
    },
    {
      id: 'kw-title',
      weight: 10,
      label: 'Keyword appears in SEO title',
      status: kw && title.toLowerCase().includes(kw) ? 'good' : 'bad',
    },
    {
      id: 'kw-desc',
      weight: 5,
      label: 'Keyword appears in meta description',
      status: kw && desc.toLowerCase().includes(kw) ? 'good' : 'warn',
    },
    {
      id: 'kw-slug',
      weight: 5,
      label: 'Keyword appears in URL slug',
      status: kw && post.slug.includes(kw.replace(/\s+/g, '-')) ? 'good' : 'warn',
    },
    {
      id: 'kw-intro',
      weight: 5,
      label: 'Keyword appears in the introduction',
      status: kw && firstPara.includes(kw) ? 'good' : 'warn',
    },
    {
      id: 'kw-density',
      weight: 5,
      label: `Keyword density ${density.toFixed(1)}%`,
      status: density >= 0.5 && density <= 2.5 ? 'good' : 'warn',
      hint: 'Between 0.5% and 2.5% reads naturally without keyword stuffing.',
    },
    {
      id: 'length',
      weight: 15,
      label: `Content length (${words} words)`,
      status: words >= 600 ? 'good' : words >= 300 ? 'warn' : 'bad',
      hint: 'In-depth posts (600+ words) tend to rank better.',
    },
    {
      id: 'headings',
      weight: 5,
      label: `Subheadings (${h2s} H2)`,
      status: h2s >= 2 ? 'good' : h2s === 1 ? 'warn' : 'bad',
      hint: 'Break content into sections with ## headings for scannability.',
    },
    {
      id: 'links',
      weight: 5,
      label: `Links (${links})`,
      status: links > 0 ? 'good' : 'warn',
      hint: 'Link to related posts or credible sources.',
    },
    {
      id: 'img-alt',
      weight: 5,
      label: images.length ? 'Images have alt text' : 'Cover or inline image',
      status: images.length
        ? images.every((m) => m[1].trim())
          ? 'good'
          : 'bad'
        : post.coverImage
          ? 'good'
          : 'warn',
      hint: 'Images improve engagement; alt text helps accessibility and image search.',
    },
  ]

  const total = checks.reduce((s, c) => s + c.weight, 0)
  const earned = checks.reduce(
    (s, c) => s + (c.status === 'good' ? c.weight : c.status === 'warn' ? c.weight / 2 : 0),
    0,
  )
  return { score: Math.round((earned / total) * 100), checks }
}
