import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, ArrowRight, Check, Link2, Pencil } from 'lucide-react'
import Seo from '../components/Seo'
import Markdown from '../components/Markdown'
import PostCard, { CategoryBadge } from '../components/PostCard'
import NotFound from './NotFound'
import { SITE } from '../config'
import { categoryById, publishedPosts, useBlog } from '../lib/store'
import { effectiveDescription, effectiveTitle, postUrl } from '../lib/seo'
import { cx, extractHeadings, formatDate, readingTime, wordCount } from '../lib/utils'

function useReadingProgress() {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement
      const max = h.scrollHeight - h.clientHeight
      setProgress(max > 0 ? Math.min(1, h.scrollTop / max) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return progress
}

function useActiveHeading(ids: string[]) {
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    if (!ids.length) return
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-80px 0px -70% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [ids])
  return active
}

const XIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
)
const LinkedInIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
  </svg>
)

export default function PostPage() {
  const { slug } = useParams()
  const state = useBlog()
  const published = useMemo(() => publishedPosts(state), [state])
  // Drafts are previewable by direct link (the author is the only user of local storage).
  const post = state.posts.find((p) => p.slug === slug)
  const headings = useMemo(() => (post ? extractHeadings(post.content) : []), [post])
  const headingIds = useMemo(() => headings.map((h) => h.id), [headings])
  const active = useActiveHeading(headingIds)
  const progress = useReadingProgress()
  const [copied, setCopied] = useState(false)

  if (!post) return <NotFound />

  const category = categoryById(state, post.categoryId)
  const idx = published.findIndex((p) => p.id === post.id)
  const newer = idx > 0 ? published[idx - 1] : null
  const older = idx >= 0 && idx < published.length - 1 ? published[idx + 1] : null
  const related = published
    .filter((p) => p.id !== post.id)
    .map((p) => ({ p, score: (p.categoryId === post.categoryId ? 2 : 0) + p.tags.filter((t) => post.tags.includes(t)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.p)

  const url = post.seo.canonicalUrl || postUrl(post)
  const title = effectiveTitle(post)
  const description = effectiveDescription(post)
  const share = encodeURIComponent(url)

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description,
      image: post.coverImage || undefined,
      datePublished: post.publishedAt ?? undefined,
      dateModified: post.updatedAt,
      wordCount: wordCount(post.content),
      keywords: post.tags.join(', ') || undefined,
      articleSection: category?.name,
      author: { '@type': 'Person', name: post.author },
      publisher: { '@type': 'Organization', name: SITE.name, logo: { '@type': 'ImageObject', url: `${SITE.url}/favicon.svg` } },
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.url },
        ...(category ? [{ '@type': 'ListItem', position: 2, name: category.name, item: `${SITE.url}/category/${category.slug}` }] : []),
        { '@type': 'ListItem', position: category ? 3 : 2, name: post.title, item: url },
      ],
    },
  ]

  const copyLink = async () => {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <>
      <Seo
        title={title}
        description={description}
        image={post.coverImage || undefined}
        type="article"
        canonical={url}
        noIndex={post.seo.noIndex || post.status === 'draft'}
        publishedTime={post.publishedAt}
        modifiedTime={post.updatedAt}
        author={post.author}
        tags={post.tags}
        section={category?.name}
        jsonLd={jsonLd}
      />

      <div className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-indigo-600" style={{ transform: `scaleX(${progress})` }} aria-hidden />

      {post.status === 'draft' && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
          You're previewing a draft. It isn't visible on the blog until published.{' '}
          <Link to={`/editor/${post.id}`} className="font-semibold underline">
            Continue editing
          </Link>
        </div>
      )}

      <article>
        <header className="mx-auto max-w-3xl px-4 pt-12 text-center sm:px-6 sm:pt-16">
          <nav aria-label="Breadcrumb" className="flex items-center justify-center gap-2 text-sm text-zinc-500">
            <Link to="/" className="hover:text-zinc-900 dark:hover:text-white">
              Blog
            </Link>
            {category && (
              <>
                <span aria-hidden>/</span>
                <CategoryBadge category={category} />
              </>
            )}
          </nav>
          <h1 className="mt-6 font-serif text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">{post.title}</h1>
          {post.excerpt && <p className="mt-5 text-xl text-pretty text-zinc-600 dark:text-zinc-400">{post.excerpt}</p>}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-zinc-500 dark:text-zinc-400">
            <span className="grid size-9 place-items-center rounded-full bg-indigo-100 font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
              {post.author.slice(0, 1)}
            </span>
            <span className="font-medium text-zinc-900 dark:text-zinc-100">{post.author}</span>
            <span aria-hidden>·</span>
            <time dateTime={post.publishedAt ?? post.updatedAt}>{formatDate(post.publishedAt ?? post.updatedAt, { dateStyle: 'long' })}</time>
            <span aria-hidden>·</span>
            <span>{readingTime(post.content)} min read</span>
            <Link to={`/editor/${post.id}`} className="btn-ghost ml-1 px-2 py-1 text-xs" title="Edit post">
              <Pencil className="size-3.5" /> Edit
            </Link>
          </div>
        </header>

        {post.coverImage && (
          <div className="mx-auto mt-12 max-w-5xl px-4 sm:px-6">
            <img src={post.coverImage} alt={post.title} className="aspect-[2/1] w-full rounded-3xl object-cover shadow-sm ring-1 ring-zinc-200/60 dark:ring-zinc-800" />
          </div>
        )}

        <div className="mx-auto mt-12 grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_minmax(0,46rem)_1fr]">
          <div className="hidden lg:block" />
          <div className="min-w-0">
            <Markdown source={post.content} className="prose-lg" />

            {post.tags.length > 0 && (
              <div className="mt-12 flex flex-wrap gap-2">
                {post.tags.map((t) => (
                  <Link
                    key={t}
                    to={`/tag/${encodeURIComponent(t)}`}
                    className="rounded-full bg-zinc-100 px-3 py-1 text-sm text-zinc-600 transition hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                  >
                    #{t}
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-zinc-200 pt-8 dark:border-zinc-800">
              <span className="mr-2 text-sm font-medium">Share this article</span>
              <a className="btn-secondary px-2.5" href={`https://twitter.com/intent/tweet?url=${share}&text=${encodeURIComponent(post.title)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X">
                <XIcon />
              </a>
              <a className="btn-secondary px-2.5" href={`https://www.linkedin.com/sharing/share-offsite/?url=${share}`} target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn">
                <LinkedInIcon />
              </a>
              <button className="btn-secondary" onClick={copyLink}>
                {copied ? <Check className="size-4 text-emerald-500" /> : <Link2 className="size-4" />}
                {copied ? 'Copied' : 'Copy link'}
              </button>
            </div>
          </div>

          {headings.length > 1 && (
            <aside className="hidden lg:block">
              <nav className="sticky top-24" aria-label="Table of contents">
                <p className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">On this page</p>
                <ul className="mt-3 space-y-2 border-l border-zinc-200 text-sm dark:border-zinc-800">
                  {headings.map((h) => (
                    <li key={h.id}>
                      <a
                        href={`#${h.id}`}
                        className={cx(
                          '-ml-px block border-l py-0.5 transition',
                          h.depth === 3 ? 'pl-6' : 'pl-3',
                          active === h.id
                            ? 'border-indigo-600 font-medium text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                            : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200',
                        )}
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>
          )}
        </div>
      </article>

      {(newer || older) && (
        <nav className="mx-auto mt-16 grid max-w-3xl gap-4 px-4 sm:grid-cols-2 sm:px-6" aria-label="More articles">
          {older ? (
            <Link to={`/blog/${older.slug}`} className="card group p-5 transition hover:ring-indigo-300 dark:hover:ring-indigo-500/40">
              <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                <ArrowLeft className="size-3" /> Previous
              </span>
              <p className="mt-1 font-medium group-hover:text-indigo-600 dark:group-hover:text-indigo-400">{older.title}</p>
            </Link>
          ) : (
            <span />
          )}
          {newer && (
            <Link to={`/blog/${newer.slug}`} className="card group p-5 text-right transition hover:ring-indigo-300 dark:hover:ring-indigo-500/40">
              <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                Next <ArrowRight className="size-3" />
              </span>
              <p className="mt-1 font-medium group-hover:text-indigo-600 dark:group-hover:text-indigo-400">{newer.title}</p>
            </Link>
          )}
        </nav>
      )}

      {related.length > 0 && (
        <section className="mt-20 border-t border-zinc-200 bg-zinc-50 py-16 dark:border-zinc-800 dark:bg-zinc-900/30">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="mb-8 text-2xl font-semibold tracking-tight">Keep reading</h2>
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <PostCard key={p.id} post={p} category={categoryById(state, p.categoryId)} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
