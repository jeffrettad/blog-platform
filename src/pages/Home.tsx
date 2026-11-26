import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ArrowRight, Search, X } from 'lucide-react'
import Seo from '../components/Seo'
import PostCard, { CategoryBadge, Cover, PostMeta } from '../components/PostCard'
import { SITE } from '../config'
import { categoryById, publishedPosts, useBlog } from '../lib/store'
import { dotClass } from '../lib/colors'
import { makeExcerpt, stripMarkdown } from '../lib/utils'

export default function Home() {
  const state = useBlog()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const [limit, setLimit] = useState<number>(SITE.postsPerPage)

  const posts = useMemo(() => publishedPosts(state), [state])
  const featured = posts.find((p) => p.featured) ?? posts[0]

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase()
    if (!needle) return posts.filter((p) => p.id !== featured?.id)
    return posts.filter((p) =>
      [p.title, p.excerpt, p.tags.join(' '), stripMarkdown(p.content)].join(' ').toLowerCase().includes(needle),
    )
  }, [posts, q, featured])

  const setQuery = (value: string) => {
    setLimit(SITE.postsPerPage)
    setParams(value ? { q: value } : {}, { replace: true })
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE.url}/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  }

  const featuredCat = featured ? categoryById(state, featured.categoryId) : null

  return (
    <>
      <Seo jsonLd={jsonLd} />

      <section className="relative overflow-hidden border-b border-zinc-200 dark:border-zinc-800">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_50%_-10%,rgb(99_102_241/0.15),transparent)] dark:bg-[radial-gradient(60rem_30rem_at_50%_-10%,rgb(99_102_241/0.2),transparent)]"
        />
        <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 sm:py-24">
          <p className="text-sm font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">The {SITE.name} Journal</p>
          <h1 className="mx-auto mt-3 max-w-3xl font-serif text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
            {SITE.tagline}.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-pretty text-zinc-600 dark:text-zinc-400">{SITE.description}</p>

          <form role="search" className="relative mx-auto mt-8 max-w-lg" onSubmit={(e) => e.preventDefault()}>
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-zinc-400" />
            <label htmlFor="search" className="sr-only">
              Search articles
            </label>
            <input
              id="search"
              type="search"
              value={q}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles, topics, tags…"
              className="input h-12 rounded-full pr-10 pl-11 text-base"
            />
            {q && (
              <button type="button" onClick={() => setQuery('')} className="absolute top-1/2 right-4 -translate-y-1/2 text-zinc-400 hover:text-zinc-600" aria-label="Clear search">
                <X className="size-4" />
              </button>
            )}
          </form>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {state.categories.map((c) => (
              <Link
                key={c.id}
                to={`/category/${c.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 ring-1 ring-zinc-200 transition hover:ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-800 dark:hover:ring-zinc-700"
              >
                <span className={`size-2 rounded-full ${dotClass[c.color]}`} />
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        {!q && featured && (
          <article className="group relative mb-16 grid items-center gap-8 lg:grid-cols-2">
            <div className="aspect-[16/10] overflow-hidden rounded-3xl bg-zinc-100 ring-1 ring-zinc-200/60 dark:bg-zinc-900 dark:ring-zinc-800">
              <Cover post={featured} category={featuredCat} className="transition duration-700 group-hover:scale-[1.02]" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">Featured</span>
                {featuredCat && <CategoryBadge category={featuredCat} />}
              </div>
              <h2 className="mt-4 font-serif text-3xl font-semibold tracking-tight text-balance group-hover:text-indigo-600 sm:text-4xl dark:group-hover:text-indigo-400">
                <Link to={`/blog/${featured.slug}`}>
                  <span className="absolute inset-0" aria-hidden />
                  {featured.title}
                </Link>
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
                {featured.excerpt || makeExcerpt(featured.content, 220)}
              </p>
              <div className="mt-5 flex items-center gap-4">
                <PostMeta post={featured} />
                <span className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 dark:text-indigo-400">
                  Read article <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                </span>
              </div>
            </div>
          </article>
        )}

        <div className="mb-8 flex items-end justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">
            {q ? `Results for "${q}"` : 'Latest articles'}
          </h2>
          <span className="text-sm text-zinc-500">
            {results.length} {results.length === 1 ? 'article' : 'articles'}
          </span>
        </div>

        {results.length === 0 ? (
          <div className="card px-6 py-16 text-center">
            <p className="font-medium">No articles found</p>
            <p className="mt-1 text-sm text-zinc-500">Try a different search term or browse a category.</p>
          </div>
        ) : (
          <>
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {results.slice(0, limit).map((p) => (
                <PostCard key={p.id} post={p} category={categoryById(state, p.categoryId)} />
              ))}
            </div>
            {results.length > limit && (
              <div className="mt-14 text-center">
                <button className="btn-secondary" onClick={() => setLimit((l) => l + SITE.postsPerPage)}>
                  Load more articles
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}
