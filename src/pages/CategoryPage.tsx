import { useMemo } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import Seo from '../components/Seo'
import PostCard from '../components/PostCard'
import NotFound from './NotFound'
import { SITE } from '../config'
import { categoryById, publishedPosts, useBlog } from '../lib/store'
import { dotClass } from '../lib/colors'

/** Archive page for either /category/:slug or /tag/:tag */
export default function CategoryPage() {
  const { slug, tag } = useParams()
  const state = useBlog()
  const category = slug ? state.categories.find((c) => c.slug === slug) : null
  const decodedTag = tag ? decodeURIComponent(tag) : null

  const posts = useMemo(
    () =>
      publishedPosts(state).filter((p) => (category ? p.categoryId === category.id : decodedTag ? p.tags.includes(decodedTag) : false)),
    [state, category, decodedTag],
  )

  if (slug && !category) return <NotFound />

  const title = category ? category.name : `#${decodedTag}`
  const description = category?.description || `Articles tagged ${decodedTag} on ${SITE.name}.`

  return (
    <>
      <Seo
        title={title}
        description={description}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: title,
          description,
          url: `${SITE.url}${category ? `/category/${category.slug}` : `/tag/${tag}`}`,
          hasPart: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE.url}/blog/${p.slug}` })),
        }}
      />
      <section className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <Link to="/" className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
            <ArrowLeft className="size-4" /> All articles
          </Link>
          <div className="mt-6 flex items-center gap-3">
            {category && <span className={`size-3 rounded-full ${dotClass[category.color]}`} />}
            <p className="text-sm font-semibold tracking-wider text-zinc-500 uppercase">{category ? 'Category' : 'Tag'}</p>
          </div>
          <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">{description}</p>
          <p className="mt-4 text-sm text-zinc-500">
            {posts.length} {posts.length === 1 ? 'article' : 'articles'}
          </p>
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        {posts.length ? (
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <PostCard key={p.id} post={p} category={categoryById(state, p.categoryId)} />
            ))}
          </div>
        ) : (
          <div className="card px-6 py-16 text-center">
            <p className="font-medium">Nothing published here yet</p>
            <p className="mt-1 text-sm text-zinc-500">Check back soon, or explore other topics.</p>
          </div>
        )}
      </div>
    </>
  )
}
