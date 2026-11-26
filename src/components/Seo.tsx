import { useLocation } from 'react-router'
import { SITE } from '../config'

interface SeoProps {
  title?: string
  description?: string
  image?: string
  type?: 'website' | 'article'
  canonical?: string
  noIndex?: boolean
  publishedTime?: string | null
  modifiedTime?: string
  author?: string
  tags?: string[]
  section?: string
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
}

/**
 * Document head management using React 19's native metadata hoisting:
 * <title>, <meta> and <link> rendered anywhere are moved into <head>.
 */
export default function Seo({
  title,
  description = SITE.description,
  image,
  type = 'website',
  canonical,
  noIndex,
  publishedTime,
  modifiedTime,
  author,
  tags = [],
  section,
  jsonLd,
}: SeoProps) {
  const { pathname } = useLocation()
  const fullTitle = title ? `${title} · ${SITE.name}` : `${SITE.name} — ${SITE.tagline}`
  const url = canonical || SITE.url + pathname

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta name="robots" content={noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'} />

      <meta property="og:site_name" content={SITE.name} />
      <meta property="og:locale" content={SITE.locale} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={title ?? SITE.name} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      {image && <meta property="og:image" content={image} />}
      {publishedTime && <meta property="article:published_time" content={publishedTime} />}
      {modifiedTime && <meta property="article:modified_time" content={modifiedTime} />}
      {author && <meta property="article:author" content={author} />}
      {section && <meta property="article:section" content={section} />}
      {tags.map((t) => (
        <meta key={t} property="article:tag" content={t} />
      ))}

      <meta name="twitter:card" content={image ? 'summary_large_image' : 'summary'} />
      <meta name="twitter:site" content={SITE.twitter} />
      <meta name="twitter:title" content={title ?? SITE.name} />
      <meta name="twitter:description" content={description} />
      {image && <meta name="twitter:image" content={image} />}

      {jsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      )}
    </>
  )
}
