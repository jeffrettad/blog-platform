import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useBlocker, useLocation, useNavigate, useParams } from 'react-router'
import { ArrowLeft, ExternalLink, ImagePlus, Loader2, Search, Settings2, Trash2, X } from 'lucide-react'
import type { Post } from '../types'
import Seo from '../components/Seo'
import MarkdownEditor, { type EditorMode } from '../components/MarkdownEditor'
import SeoPanel from '../components/SeoPanel'
import ConfirmDialog from '../components/ConfirmDialog'
import NotFound from './NotFound'
import { actions, emptyPost, useBlog } from '../lib/store'
import { analyzeSeo } from '../lib/seo'
import { toast } from '../lib/toast'
import { compressImage, cx, formatDate, slugify } from '../lib/utils'

/** Snapshot used to detect unsaved changes (ignores bookkeeping fields). */
const snapshot = ({ updatedAt: _u, ...rest }: Post) => JSON.stringify(rest)

/**
 * Keeps the editor mounted when a brand-new post gets its id (URL changes from
 * /editor to /editor/:id) but remounts it when opening a different post.
 */
export default function EditorRoute() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const created = useRef<{ id: string; key: string } | null>(null)
  const key = id && created.current?.id === id ? created.current.key : (id ?? `new:${location.key}`)
  const state = useBlog()

  if (id && created.current?.id !== id && !state.posts.some((p) => p.id === id)) return <NotFound />

  return (
    <Editor
      key={key}
      initial={id ? state.posts.find((p) => p.id === id) : undefined}
      onCreated={(newId) => {
        created.current = { id: newId, key }
        navigate(`/editor/${newId}`, { replace: true })
      }}
    />
  )
}

function Editor({ initial, onCreated }: { initial?: Post; onCreated: (id: string) => void }) {
  const navigate = useNavigate()
  const { categories } = useBlog()
  const [post, setPost] = useState<Post>(() => initial ?? emptyPost())
  const [saved, setSaved] = useState(() => snapshot(post))
  const [isNew, setIsNew] = useState(!initial)
  const [autoSlug, setAutoSlug] = useState(() => !initial?.publishedAt && (!initial || initial.slug === slugify(initial.title)))
  const [mode, setMode] = useState<EditorMode>(() => (window.innerWidth >= 1024 ? 'split' : 'write'))
  const [tab, setTab] = useState<'post' | 'seo'>('post')
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const dirty = snapshot(post) !== saved
  const hasContent = Boolean(post.title.trim() || post.content.trim())
  const seoScore = useMemo(() => analyzeSeo(post).score, [post])

  const update = (patch: Partial<Post>) => setPost((p) => ({ ...p, ...patch }))
  const updateSeo = (patch: Partial<Post['seo']>) => setPost((p) => ({ ...p, seo: { ...p.seo, ...patch } }))

  const persist = useCallback(
    (next: Post, opts: { silent?: boolean; message?: string } = {}) => {
      const result = actions.savePost(next)
      setPost(result)
      setSaved(snapshot(result))
      if (isNew) {
        setIsNew(false)
        onCreated(result.id)
      }
      if (!opts.silent) toast(opts.message ?? 'Changes saved')
      return result
    },
    [isNew, onCreated],
  )

  const save = (status: Post['status'] = post.status) => {
    if (status === 'published' && !post.title.trim()) {
      toast('Add a title before publishing', 'error')
      return
    }
    if (!hasContent) {
      toast('Write something before saving', 'error')
      return
    }
    const message =
      status === 'published' && post.status === 'draft'
        ? 'Post published 🎉'
        : status === 'draft' && post.status === 'published'
          ? 'Post reverted to draft'
          : post.status === 'published'
            ? 'Published post updated'
            : 'Draft saved'
    persist({ ...post, title: post.title.trim(), status }, { message })
  }

  // Autosave drafts shortly after typing stops. Published posts only change on explicit Update.
  useEffect(() => {
    if (!dirty || post.status !== 'draft' || !hasContent) return
    setSaving(true)
    const t = setTimeout(() => {
      persist(post, { silent: true })
      setSaving(false)
    }, 1500)
    return () => {
      clearTimeout(t)
      setSaving(false)
    }
  }, [post, dirty, hasContent, persist])

  // Ctrl/Cmd+S
  const saveRef = useRef(save)
  saveRef.current = save
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        saveRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Warn about unsaved changes on tab close / in-app navigation.
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])
  const bypassBlocker = useRef(false)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      !bypassBlocker.current && dirty && hasContent && currentLocation.pathname !== nextLocation.pathname && nextLocation.pathname !== `/editor/${post.id}`,
  )

  const onTitle = (title: string) => update(autoSlug ? { title, slug: slugify(title) } : { title })

  const statusLabel = saving ? (
    <span className="inline-flex items-center gap-1.5">
      <Loader2 className="size-3 animate-spin" /> Saving…
    </span>
  ) : dirty && hasContent ? (
    <span className="text-amber-600 dark:text-amber-400">Unsaved changes</span>
  ) : isNew ? (
    'New post'
  ) : (
    `Saved · ${formatDate(post.updatedAt, { timeStyle: 'short' })}`
  )

  return (
    <div className="mx-auto flex max-w-[100rem] flex-col lg:h-[calc(100dvh-4rem)]">
      <Seo title={post.title ? `Editing: ${post.title}` : 'New post'} noIndex />

      {/* Top bar */}
      <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 px-4 py-3 sm:px-6 dark:border-zinc-800">
        <Link to="/dashboard" className="btn-ghost px-2" aria-label="Back to dashboard">
          <ArrowLeft className="size-4" />
        </Link>
        <span
          className={cx(
            'rounded-full px-2 py-0.5 text-xs font-medium',
            post.status === 'published'
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
              : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
          )}
        >
          {post.status === 'published' ? 'Published' : 'Draft'}
        </span>
        <span className="text-xs text-zinc-500">{statusLabel}</span>

        <div className="ml-auto flex items-center gap-2">
          {!isNew && (
            <>
              <button className="btn-ghost px-2.5 text-rose-600 dark:text-rose-400" onClick={() => setConfirmDelete(true)} aria-label="Delete post">
                <Trash2 className="size-4" />
              </button>
              <a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer" className="btn-secondary hidden sm:inline-flex">
                <ExternalLink className="size-4" /> View
              </a>
            </>
          )}
          {post.status === 'draft' ? (
            <>
              <button className="btn-secondary" onClick={() => save('draft')} disabled={!hasContent}>
                Save draft
              </button>
              <button className="btn-primary" onClick={() => save('published')}>
                Publish
              </button>
            </>
          ) : (
            <>
              <button className="btn-secondary" onClick={() => save('draft')}>
                Unpublish
              </button>
              <button className="btn-primary" onClick={() => save('published')} disabled={!dirty}>
                Update
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Writing area */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 p-4 sm:p-6">
          <textarea
            value={post.title}
            onChange={(e) => onTitle(e.target.value.replace(/\n/g, ''))}
            placeholder="Post title"
            rows={1}
            aria-label="Post title"
            className="field-sizing-content w-full resize-none bg-transparent font-serif text-3xl font-semibold tracking-tight outline-none placeholder:text-zinc-300 sm:text-4xl dark:placeholder:text-zinc-700"
          />
          <MarkdownEditor value={post.content} onChange={(content) => update({ content })} mode={mode} onModeChange={setMode} />
        </div>

        {/* Sidebar */}
        <aside className="flex min-h-0 w-full flex-col border-t border-zinc-200 lg:w-[23rem] lg:border-t-0 lg:border-l dark:border-zinc-800">
          <div className="flex border-b border-zinc-200 dark:border-zinc-800" role="tablist">
            {(
              [
                { id: 'post', label: 'Post settings', icon: <Settings2 className="size-4" /> },
                {
                  id: 'seo',
                  label: 'SEO',
                  icon: <Search className="size-4" />,
                  badge: seoScore,
                },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={cx(
                  '-mb-px flex flex-1 items-center justify-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition',
                  tab === t.id
                    ? 'border-indigo-600 text-zinc-900 dark:border-indigo-400 dark:text-white'
                    : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-white',
                )}
              >
                {t.icon}
                {t.label}
                {'badge' in t && (
                  <span
                    className={cx(
                      'rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums',
                      t.badge >= 80
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                        : t.badge >= 50
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                          : 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
                    )}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            {tab === 'post' ? (
              <PostSettings
                post={post}
                categories={categories}
                update={update}
                onSlug={(slug) => {
                  setAutoSlug(false)
                  update({ slug: slugify(slug) })
                }}
              />
            ) : (
              <SeoPanel post={post} onSeoChange={updateSeo} />
            )}
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this post?"
        message={`"${post.title || 'Untitled'}" will be permanently deleted. This can't be undone.`}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          bypassBlocker.current = true
          actions.deletePost(post.id)
          setConfirmDelete(false)
          toast('Post deleted')
          navigate('/dashboard')
        }}
      />
      <ConfirmDialog
        open={blocker.state === 'blocked'}
        title="Leave without saving?"
        message="You have unsaved changes to this post. If you leave now they'll be lost."
        confirmLabel="Discard changes"
        onCancel={() => blocker.reset?.()}
        onConfirm={() => blocker.proceed?.()}
      />
    </div>
  )
}

function PostSettings({
  post,
  categories,
  update,
  onSlug,
}: {
  post: Post
  categories: ReturnType<typeof useBlog>['categories']
  update: (patch: Partial<Post>) => void
  onSlug: (slug: string) => void
}) {
  const [tagInput, setTagInput] = useState('')
  const coverFile = useRef<HTMLInputElement>(null)

  const addTag = (raw: string) => {
    const tag = raw.trim().toLowerCase().replace(/^#/, '')
    if (tag && !post.tags.includes(tag)) update({ tags: [...post.tags, tag] })
    setTagInput('')
  }
  const onTagKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addTag(tagInput)
    } else if (e.key === 'Backspace' && !tagInput && post.tags.length) {
      update({ tags: post.tags.slice(0, -1) })
    }
  }

  const onCover = async (file?: File) => {
    if (!file) return
    try {
      update({ coverImage: await compressImage(file) })
    } catch (err) {
      toast((err as Error).message, 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <label className="label" htmlFor="slug">
          URL slug
        </label>
        <div className="flex items-center rounded-lg shadow-sm ring-1 ring-zinc-200 ring-inset focus-within:ring-2 focus-within:ring-indigo-500 dark:ring-zinc-800">
          <span className="pl-3 text-sm text-zinc-400">/blog/</span>
          <input
            id="slug"
            className="w-full bg-transparent py-2 pr-3 text-sm outline-none"
            value={post.slug}
            onChange={(e) => onSlug(e.target.value)}
            placeholder="generated-from-title"
          />
        </div>
        {post.publishedAt && <p className="mt-1.5 text-xs text-amber-600 dark:text-amber-400">Changing the slug of a published post breaks existing links.</p>}
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="label mb-0" htmlFor="category">
            Category
          </label>
          <Link to="/dashboard/categories" className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400">
            Manage
          </Link>
        </div>
        <select id="category" className="input" value={post.categoryId ?? ''} onChange={(e) => update({ categoryId: e.target.value || null })}>
          <option value="">Uncategorized</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="label" htmlFor="tags">
          Tags
        </label>
        <div className="input flex flex-wrap items-center gap-1.5 py-1.5 focus-within:ring-2 focus-within:ring-indigo-500">
          {post.tags.map((t) => (
            <span key={t} className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 text-xs dark:bg-zinc-800">
              #{t}
              <button onClick={() => update({ tags: post.tags.filter((x) => x !== t) })} aria-label={`Remove tag ${t}`} className="text-zinc-400 hover:text-zinc-700">
                <X className="size-3" />
              </button>
            </span>
          ))}
          <input
            id="tags"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={onTagKey}
            onBlur={() => tagInput && addTag(tagInput)}
            placeholder={post.tags.length ? '' : 'Add tags, press Enter'}
            className="min-w-24 flex-1 bg-transparent py-0.5 text-sm outline-none"
          />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="excerpt">
          Excerpt
        </label>
        <textarea
          id="excerpt"
          rows={3}
          className="input resize-none"
          value={post.excerpt}
          onChange={(e) => update({ excerpt: e.target.value })}
          placeholder="A short summary shown on cards and under the title"
        />
        <p className="mt-1 text-right text-[11px] text-zinc-500 tabular-nums">{post.excerpt.length} characters</p>
      </div>

      <div>
        <p className="label">Cover image</p>
        {post.coverImage ? (
          <div className="group relative overflow-hidden rounded-xl ring-1 ring-zinc-200 dark:ring-zinc-800">
            <img src={post.coverImage} alt="Cover preview" className="aspect-video w-full object-cover" />
            <button
              onClick={() => update({ coverImage: '' })}
              className="absolute top-2 right-2 rounded-full bg-zinc-900/70 p-1.5 text-white opacity-0 transition group-hover:opacity-100 focus:opacity-100"
              aria-label="Remove cover image"
            >
              <X className="size-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => coverFile.current?.click()}
            className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-zinc-200 text-sm text-zinc-500 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-zinc-800"
          >
            <ImagePlus className="size-6" />
            Upload a cover image
          </button>
        )}
        <input
          className="input mt-2"
          placeholder="…or paste an image URL"
          value={post.coverImage.startsWith('data:') ? '' : post.coverImage}
          onChange={(e) => update({ coverImage: e.target.value })}
          aria-label="Cover image URL"
        />
        <input ref={coverFile} type="file" accept="image/*" hidden onChange={(e) => (onCover(e.target.files?.[0]), (e.target.value = ''))} />
      </div>

      <div>
        <label className="label" htmlFor="author">
          Author
        </label>
        <input id="author" className="input" value={post.author} onChange={(e) => update({ author: e.target.value })} />
      </div>

      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" className="mt-0.5 size-4 accent-indigo-600" checked={post.featured} onChange={(e) => update({ featured: e.target.checked })} />
        <span>
          <span className="font-medium">Feature on homepage</span>
          <span className="block text-xs text-zinc-500">Shown in the hero spot above the latest articles.</span>
        </span>
      </label>
    </div>
  )
}
