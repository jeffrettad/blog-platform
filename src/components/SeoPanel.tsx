import { useMemo } from 'react'
import { CheckCircle2, CircleAlert, CircleX } from 'lucide-react'
import type { Post } from '../types'
import { SITE } from '../config'
import { DESC_RANGE, TITLE_RANGE, analyzeSeo, effectiveDescription, effectiveTitle, postUrl } from '../lib/seo'
import { cx } from '../lib/utils'

interface Props {
  post: Post
  onSeoChange: (patch: Partial<Post['seo']>) => void
}

function ScoreRing({ score }: { score: number }) {
  const r = 26
  const c = 2 * Math.PI * r
  const tone = score >= 80 ? 'text-emerald-500' : score >= 50 ? 'text-amber-500' : 'text-rose-500'
  const label = score >= 80 ? 'Good' : score >= 50 ? 'Needs work' : 'Poor'
  return (
    <div className="flex items-center gap-4">
      <div className="relative size-16" role="img" aria-label={`SEO score ${score} out of 100`}>
      <svg viewBox="0 0 64 64" className="size-16 -rotate-90" aria-hidden>
        <circle cx="32" cy="32" r={r} className="fill-none stroke-zinc-200 dark:stroke-zinc-800" strokeWidth="6" />
        <circle
          cx="32"
          cy="32"
          r={r}
          className={cx('fill-none stroke-current transition-all duration-500', tone)}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (score / 100) * c}
        />
      </svg>
        <span className="absolute inset-0 grid place-items-center text-base font-semibold tabular-nums">{score}</span>
      </div>
      <div>
        <p className={cx('font-semibold', tone)}>{label}</p>
        <p className="text-xs text-zinc-500">SEO score, updated as you write</p>
      </div>
    </div>
  )
}

function Counter({ length, range }: { length: number; range: readonly [number, number] }) {
  const pct = Math.min(100, (length / range[1]) * 100)
  const tone = length === 0 ? 'bg-zinc-300' : length < range[0] ? 'bg-amber-500' : length <= range[1] ? 'bg-emerald-500' : 'bg-rose-500'
  return (
    <div className="mt-1.5 flex items-center gap-2">
      <div className="h-1 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div className={cx('h-full rounded-full transition-all', tone)} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-14 text-right text-[11px] text-zinc-500 tabular-nums">
        {length}/{range[1]}
      </span>
    </div>
  )
}

export default function SeoPanel({ post, onSeoChange }: Props) {
  const { score, checks } = useMemo(() => analyzeSeo(post), [post])
  const title = effectiveTitle(post) || 'Untitled post'
  const description = effectiveDescription(post) || 'Add a meta description to control how this post appears in search results.'
  const url = postUrl({ slug: post.slug || 'your-post-slug' })
  const host = new URL(SITE.url).host

  const statusIcon = {
    good: <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />,
    warn: <CircleAlert className="size-4 shrink-0 text-amber-500" />,
    bad: <CircleX className="size-4 shrink-0 text-rose-500" />,
  }

  return (
    <div className="space-y-6">
      <ScoreRing score={score} />

      <div>
        <p className="label">Search preview</p>
        <div className="rounded-xl bg-white p-4 ring-1 ring-zinc-200 dark:bg-zinc-950 dark:ring-zinc-800">
          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">{SITE.name[0]}</span>
            <div className="leading-tight">
              <p className="text-xs text-zinc-800 dark:text-zinc-200">{SITE.name}</p>
              <p className="truncate text-[11px] text-zinc-500">
                {host} › blog › {post.slug || '…'}
              </p>
            </div>
          </div>
          <p className="mt-2 line-clamp-1 text-lg leading-snug text-[#1a0dab] dark:text-[#8ab4f8]">{title}</p>
          <p className="mt-1 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">{description}</p>
        </div>
      </div>

      <div>
        <p className="label">Social card preview</p>
        <div className="overflow-hidden rounded-xl ring-1 ring-zinc-200 dark:ring-zinc-800">
          {post.coverImage ? (
            <img src={post.coverImage} alt="" className="aspect-[1.91/1] w-full object-cover" />
          ) : (
            <div className="grid aspect-[1.91/1] place-items-center bg-zinc-100 text-xs text-zinc-400 dark:bg-zinc-900">No cover image</div>
          )}
          <div className="bg-zinc-50 p-3 dark:bg-zinc-900">
            <p className="text-[11px] text-zinc-500 uppercase">{host}</p>
            <p className="line-clamp-1 text-sm font-semibold">{title}</p>
            <p className="line-clamp-1 text-xs text-zinc-500">{description}</p>
          </div>
        </div>
      </div>

      <div>
        <label className="label" htmlFor="focus-kw">
          Focus keyword
        </label>
        <input
          id="focus-kw"
          className="input"
          value={post.seo.focusKeyword}
          onChange={(e) => onSeoChange({ focusKeyword: e.target.value })}
          placeholder="e.g. markdown editor"
        />
      </div>

      <div>
        <label className="label" htmlFor="meta-title">
          SEO title
        </label>
        <input
          id="meta-title"
          className="input"
          value={post.seo.metaTitle}
          onChange={(e) => onSeoChange({ metaTitle: e.target.value })}
          placeholder={post.title || 'Defaults to the post title'}
        />
        <Counter length={effectiveTitle(post).length} range={TITLE_RANGE} />
      </div>

      <div>
        <label className="label" htmlFor="meta-desc">
          Meta description
        </label>
        <textarea
          id="meta-desc"
          rows={3}
          className="input resize-none"
          value={post.seo.metaDescription}
          onChange={(e) => onSeoChange({ metaDescription: e.target.value })}
          placeholder="Defaults to the excerpt or the first lines of the post"
        />
        <Counter length={effectiveDescription(post).length} range={DESC_RANGE} />
      </div>

      <div>
        <label className="label" htmlFor="canonical">
          Canonical URL
        </label>
        <input
          id="canonical"
          type="url"
          className="input"
          value={post.seo.canonicalUrl}
          onChange={(e) => onSeoChange({ canonicalUrl: e.target.value })}
          placeholder={url}
        />
        <p className="mt-1.5 text-xs text-zinc-500">Set this only if the post was first published elsewhere.</p>
      </div>

      <label className="flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          className="mt-0.5 size-4 rounded accent-indigo-600"
          checked={post.seo.noIndex}
          onChange={(e) => onSeoChange({ noIndex: e.target.checked })}
        />
        <span>
          <span className="font-medium">Hide from search engines</span>
          <span className="block text-xs text-zinc-500">Adds noindex and excludes the post from the sitemap.</span>
        </span>
      </label>

      <div>
        <p className="label">Checklist</p>
        <ul className="space-y-2.5">
          {checks.map((c) => (
            <li key={c.id} className="flex gap-2.5 text-sm">
              {statusIcon[c.status]}
              <div>
                <p className="leading-tight">{c.label}</p>
                {c.status !== 'good' && c.hint && <p className="mt-0.5 text-xs text-zinc-500">{c.hint}</p>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
