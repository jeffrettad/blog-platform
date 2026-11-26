import { useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import {
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FilePlus2,
  Pencil,
  RotateCcw,
  Rss,
  Search,
  Star,
  Trash2,
  Upload,
} from 'lucide-react'
import type { Post } from '../types'
import Seo from '../components/Seo'
import DashboardNav from '../components/DashboardNav'
import ConfirmDialog from '../components/ConfirmDialog'
import { CategoryBadge } from '../components/PostCard'
import { actions, categoryById, useBlog } from '../lib/store'
import { analyzeSeo } from '../lib/seo'
import { buildRss, buildSitemap } from '../lib/feeds'
import { toast } from '../lib/toast'
import { cx, downloadFile, formatDate, wordCount } from '../lib/utils'

type StatusFilter = 'all' | Post['status']

function ScorePill({ score }: { score: number }) {
  return (
    <span
      className={cx(
        'inline-flex min-w-9 justify-center rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums',
        score >= 80
          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
          : score >= 50
            ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'
            : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
      )}
    >
      {score}
    </span>
  )
}

export default function Dashboard() {
  const state = useBlog()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [cat, setCat] = useState('')
  const [toDelete, setToDelete] = useState<Post | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const importRef = useRef<HTMLInputElement>(null)

  const rows = useMemo(
    () =>
      state.posts
        .map((p) => ({ post: p, score: analyzeSeo(p).score }))
        .sort((a, b) => b.post.updatedAt.localeCompare(a.post.updatedAt)),
    [state.posts],
  )

  const filtered = rows.filter(({ post }) => {
    if (status !== 'all' && post.status !== status) return false
    if (cat && (cat === 'none' ? post.categoryId !== null : post.categoryId !== cat)) return false
    if (q && !`${post.title} ${post.tags.join(' ')}`.toLowerCase().includes(q.toLowerCase())) return false
    return true
  })

  const published = rows.filter((r) => r.post.status === 'published')
  const stats = [
    { label: 'Published', value: published.length },
    { label: 'Drafts', value: rows.length - published.length },
    { label: 'Words written', value: rows.reduce((s, r) => s + wordCount(r.post.content), 0).toLocaleString() },
    {
      label: 'Avg. SEO score',
      value: published.length ? Math.round(published.reduce((s, r) => s + r.score, 0) / published.length) : '—',
    },
  ]

  const counts: Record<StatusFilter, number> = {
    all: rows.length,
    published: published.length,
    draft: rows.length - published.length,
  }

  const onImport = async (file?: File) => {
    if (!file) return
    try {
      actions.importData(JSON.parse(await file.text()))
      toast('Backup imported')
    } catch (err) {
      toast(`Import failed: ${(err as Error).message}`, 'error')
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Seo title="Dashboard" noIndex />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-zinc-500">Manage your posts, categories and search visibility.</p>
        </div>
        <Link to="/editor" className="btn-primary">
          <FilePlus2 className="size-4" /> New post
        </Link>
      </div>

      <DashboardNav />

      <dl className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <dt className="text-sm text-zinc-500">{s.label}</dt>
            <dd className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>

      {/* Filters */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-900" role="tablist" aria-label="Filter by status">
          {(['all', 'published', 'draft'] as const).map((s) => (
            <button
              key={s}
              role="tab"
              aria-selected={status === s}
              onClick={() => setStatus(s)}
              className={cx(
                'rounded-md px-3 py-1.5 text-sm font-medium capitalize transition',
                status === s ? 'bg-white shadow-sm dark:bg-zinc-800' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white',
              )}
            >
              {s === 'draft' ? 'Drafts' : s} <span className="text-zinc-400 tabular-nums">{counts[s]}</span>
            </button>
          ))}
        </div>
        <select className="input sm:w-48" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>
          {state.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
          <option value="none">Uncategorized</option>
        </select>
        <div className="relative sm:ml-auto sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" />
          <input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search posts" aria-label="Search posts" />
        </div>
      </div>

      {/* Posts table */}
      <div className="card mt-4 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-left text-xs tracking-wide text-zinc-500 uppercase dark:border-zinc-800 dark:bg-zinc-900">
              <tr>
                <th className="px-5 py-3 font-medium">Title</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="hidden px-5 py-3 font-medium md:table-cell">Category</th>
                <th className="px-5 py-3 font-medium">SEO</th>
                <th className="hidden px-5 py-3 font-medium sm:table-cell">Updated</th>
                <th className="px-5 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {filtered.map(({ post, score }) => {
                const category = categoryById(state, post.categoryId)
                return (
                  <tr key={post.id} className="group hover:bg-zinc-50/60 dark:hover:bg-zinc-900/40">
                    <td className="max-w-xs px-5 py-4">
                      <Link to={`/editor/${post.id}`} className="flex items-center gap-1.5 font-medium hover:text-indigo-600 dark:hover:text-indigo-400">
                        {post.featured && <Star className="size-3.5 shrink-0 fill-amber-400 text-amber-400" aria-label="Featured" />}
                        <span className="truncate">{post.title || 'Untitled draft'}</span>
                      </Link>
                      <p className="truncate text-xs text-zinc-500">/blog/{post.slug}</p>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => {
                          if (post.status === 'draft' && !post.title.trim()) return toast('Add a title before publishing', 'error')
                          actions.setStatus(post.id, post.status === 'published' ? 'draft' : 'published')
                          toast(post.status === 'published' ? 'Moved to drafts' : 'Post published')
                        }}
                        title={post.status === 'published' ? 'Click to unpublish' : 'Click to publish'}
                        className={cx(
                          'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium transition hover:opacity-80',
                          post.status === 'published'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                            : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
                        )}
                      >
                        <span className={cx('size-1.5 rounded-full', post.status === 'published' ? 'bg-emerald-500' : 'bg-zinc-400')} />
                        {post.status === 'published' ? 'Published' : 'Draft'}
                      </button>
                    </td>
                    <td className="hidden px-5 py-4 md:table-cell">
                      {category ? <CategoryBadge category={category} link={false} /> : <span className="text-zinc-400">—</span>}
                    </td>
                    <td className="px-5 py-4">
                      <ScorePill score={score} />
                    </td>
                    <td className="hidden px-5 py-4 whitespace-nowrap text-zinc-500 sm:table-cell">{formatDate(post.updatedAt)}</td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-0.5">
                        <Link to={`/editor/${post.id}`} className="btn-ghost p-2" title="Edit" aria-label="Edit">
                          <Pencil className="size-4" />
                        </Link>
                        <Link to={`/blog/${post.slug}`} className="btn-ghost p-2" title="View" aria-label="View">
                          <ExternalLink className="size-4" />
                        </Link>
                        <button
                          className="btn-ghost p-2"
                          title="Duplicate"
                          aria-label="Duplicate"
                          onClick={() => (actions.duplicatePost(post.id), toast('Post duplicated as a draft'))}
                        >
                          <Copy className="size-4" />
                        </button>
                        <button className="btn-ghost p-2 hover:text-rose-600" title="Delete" aria-label="Delete" onClick={() => setToDelete(post)}>
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center text-zinc-500">
                    No posts match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tools */}
      <section className="mt-12">
        <h2 className="text-lg font-semibold tracking-tight">SEO &amp; data tools</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Generate files for search engines and feed readers, and back up your content. Upload sitemap.xml and rss.xml to your site's root.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ToolCard
            icon={<FileCode2 className="size-5" />}
            title="sitemap.xml"
            body="Every published, indexable post and category."
            action="Download"
            onClick={() => downloadFile('sitemap.xml', buildSitemap(state), 'application/xml')}
          />
          <ToolCard
            icon={<Rss className="size-5" />}
            title="rss.xml"
            body="RSS 2.0 feed of your 20 most recent posts."
            action="Download"
            onClick={() => downloadFile('rss.xml', buildRss(state), 'application/rss+xml')}
          />
          <ToolCard
            icon={<Download className="size-5" />}
            title="Export backup"
            body="All posts and categories as a JSON file."
            action="Export"
            onClick={() => downloadFile(`inkwell-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(state, null, 2), 'application/json')}
          />
          <ToolCard
            icon={<Upload className="size-5" />}
            title="Import backup"
            body="Replace all content with a JSON backup."
            action="Import"
            onClick={() => importRef.current?.click()}
          />
        </div>
        <button className="btn-ghost mt-4 text-xs" onClick={() => setConfirmReset(true)}>
          <RotateCcw className="size-3.5" /> Reset to demo content
        </button>
        <input ref={importRef} type="file" accept="application/json,.json" hidden onChange={(e) => (onImport(e.target.files?.[0]), (e.target.value = ''))} />
      </section>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this post?"
        message={`"${toDelete?.title || 'Untitled draft'}" will be permanently deleted. This can't be undone.`}
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete) actions.deletePost(toDelete.id)
          setToDelete(null)
          toast('Post deleted')
        }}
      />
      <ConfirmDialog
        open={confirmReset}
        title="Reset all content?"
        message="This replaces every post and category with the original demo content. Export a backup first if you want to keep your work."
        confirmLabel="Reset content"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          actions.reset()
          setConfirmReset(false)
          toast('Demo content restored')
        }}
      />
    </div>
  )
}

function ToolCard({ icon, title, body, action, onClick }: { icon: ReactNode; title: string; body: string; action: string; onClick: () => void }) {
  return (
    <div className="card flex flex-col p-5">
      <div className="grid size-9 place-items-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">{icon}</div>
      <p className="mt-3 font-medium">{title}</p>
      <p className="mt-1 flex-1 text-sm text-zinc-500">{body}</p>
      <button className="btn-secondary mt-4" onClick={onClick}>
        {action}
      </button>
    </div>
  )
}
