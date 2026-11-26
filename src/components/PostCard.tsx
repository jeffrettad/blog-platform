import { Link } from 'react-router'
import { Clock } from 'lucide-react'
import type { Category, Post } from '../types'
import { badgeClass, gradientClass } from '../lib/colors'
import { cx, formatDate, makeExcerpt, readingTime } from '../lib/utils'

export function CategoryBadge({ category, link = true }: { category: Category; link?: boolean }) {
  const cls = cx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset', badgeClass[category.color])
  return link ? (
    <Link to={`/category/${category.slug}`} className={cx(cls, 'relative z-10 hover:opacity-80')}>
      {category.name}
    </Link>
  ) : (
    <span className={cls}>{category.name}</span>
  )
}

export function Cover({ post, category, className }: { post: Post; category: Category | null; className?: string }) {
  return post.coverImage ? (
    <img src={post.coverImage} alt="" loading="lazy" decoding="async" className={cx('h-full w-full object-cover', className)} />
  ) : (
    <div className={cx('h-full w-full bg-gradient-to-br', gradientClass[category?.color ?? 'indigo'], className)} />
  )
}

export function PostMeta({ post }: { post: Post }) {
  return (
    <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
      <time dateTime={post.publishedAt ?? post.updatedAt}>{formatDate(post.publishedAt ?? post.updatedAt)}</time>
      <span aria-hidden>·</span>
      <span className="inline-flex items-center gap-1">
        <Clock className="size-3" /> {readingTime(post.content)} min read
      </span>
    </div>
  )
}

export default function PostCard({ post, category }: { post: Post; category: Category | null }) {
  return (
    <article className="group relative flex flex-col">
      <div className="aspect-[16/9] overflow-hidden rounded-2xl bg-zinc-100 ring-1 ring-zinc-200/60 dark:bg-zinc-900 dark:ring-zinc-800">
        <Cover post={post} category={category} className="transition duration-500 group-hover:scale-[1.03]" />
      </div>
      <div className="mt-4 flex items-center gap-3">
        {category && <CategoryBadge category={category} />}
        <PostMeta post={post} />
      </div>
      <h3 className="mt-3 text-lg leading-snug font-semibold tracking-tight text-zinc-900 group-hover:text-indigo-600 dark:text-zinc-100 dark:group-hover:text-indigo-400">
        <Link to={`/blog/${post.slug}`}>
          <span className="absolute inset-0" aria-hidden />
          {post.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        {post.excerpt || makeExcerpt(post.content)}
      </p>
    </article>
  )
}
