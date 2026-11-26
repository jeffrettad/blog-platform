import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { FilePlus2, Pencil, Plus, Trash2 } from 'lucide-react'
import type { Category, CategoryColor } from '../types'
import Seo from '../components/Seo'
import DashboardNav from '../components/DashboardNav'
import ConfirmDialog from '../components/ConfirmDialog'
import { actions, useBlog } from '../lib/store'
import { CATEGORY_COLORS, dotClass } from '../lib/colors'
import { toast } from '../lib/toast'
import { cx, slugify, uid } from '../lib/utils'

type Draft = { id: string; name: string; slug: string; description: string; color: CategoryColor }

const blank = (): Draft => ({ id: uid(), name: '', slug: '', description: '', color: 'indigo' })

export default function Categories() {
  const { categories, posts } = useBlog()
  const [draft, setDraft] = useState<Draft>(blank)
  const [editing, setEditing] = useState(false)
  const [toDelete, setToDelete] = useState<Category | null>(null)

  const count = (id: string) => posts.filter((p) => p.categoryId === id).length
  const published = (id: string) => posts.filter((p) => p.categoryId === id && p.status === 'published').length

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const name = draft.name.trim()
    if (!name) return toast('Category name is required', 'error')
    if (categories.some((c) => c.id !== draft.id && c.name.toLowerCase() === name.toLowerCase()))
      return toast('A category with that name already exists', 'error')
    actions.saveCategory({ ...draft, name, description: draft.description.trim() })
    toast(editing ? 'Category updated' : 'Category created')
    setDraft(blank())
    setEditing(false)
  }

  const edit = (c: Category) => {
    setDraft({ ...c })
    setEditing(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Seo title="Categories" noIndex />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-zinc-500">Organize your writing into topics readers can browse.</p>
        </div>
        <Link to="/editor" className="btn-primary">
          <FilePlus2 className="size-4" /> New post
        </Link>
      </div>
      <DashboardNav />

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[22rem_1fr]">
        <form onSubmit={submit} className="card space-y-5 p-6 lg:sticky lg:top-24">
          <h2 className="font-semibold">{editing ? 'Edit category' : 'New category'}</h2>
          <div>
            <label className="label" htmlFor="cat-name">
              Name
            </label>
            <input
              id="cat-name"
              className="input"
              value={draft.name}
              onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value, slug: editing ? d.slug : slugify(e.target.value) }))}
              placeholder="e.g. Tutorials"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="cat-slug">
              Slug
            </label>
            <div className="flex items-center rounded-lg shadow-sm ring-1 ring-zinc-200 ring-inset focus-within:ring-2 focus-within:ring-indigo-500 dark:ring-zinc-800">
              <span className="pl-3 text-sm text-zinc-400">/category/</span>
              <input
                id="cat-slug"
                className="w-full bg-transparent py-2 pr-3 text-sm outline-none"
                value={draft.slug}
                onChange={(e) => setDraft((d) => ({ ...d, slug: slugify(e.target.value) }))}
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="cat-desc">
              Description
            </label>
            <textarea
              id="cat-desc"
              rows={3}
              className="input resize-none"
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
              placeholder="Used as the meta description of the category page"
            />
          </div>
          <fieldset>
            <legend className="label">Color</legend>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setDraft((d) => ({ ...d, color: c }))}
                  className={cx(
                    'size-7 rounded-full ring-offset-2 transition dark:ring-offset-zinc-900',
                    dotClass[c],
                    draft.color === c ? 'ring-2 ring-zinc-900 dark:ring-white' : 'hover:scale-110',
                  )}
                  aria-label={c}
                  aria-pressed={draft.color === c}
                />
              ))}
            </div>
          </fieldset>
          <div className="flex gap-2">
            <button type="submit" className="btn-primary flex-1">
              {editing ? 'Save changes' : (
                <>
                  <Plus className="size-4" /> Add category
                </>
              )}
            </button>
            {editing && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setDraft(blank())
                  setEditing(false)
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="card divide-y divide-zinc-100 dark:divide-zinc-800">
          {categories.length === 0 && <p className="p-10 text-center text-sm text-zinc-500">No categories yet. Create your first one.</p>}
          {categories.map((c) => (
            <div key={c.id} className="flex items-start gap-4 p-5">
              <span className={cx('mt-1.5 size-3 shrink-0 rounded-full', dotClass[c.color])} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <Link to={`/category/${c.slug}`} className="font-medium hover:text-indigo-600 dark:hover:text-indigo-400">
                    {c.name}
                  </Link>
                  <span className="text-xs text-zinc-500">/category/{c.slug}</span>
                </div>
                {c.description && <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{c.description}</p>}
                <p className="mt-2 text-xs text-zinc-500">
                  {published(c.id)} published · {count(c.id) - published(c.id)} drafts
                </p>
              </div>
              <div className="flex gap-0.5">
                <button className="btn-ghost p-2" onClick={() => edit(c)} aria-label={`Edit ${c.name}`}>
                  <Pencil className="size-4" />
                </button>
                <button className="btn-ghost p-2 hover:text-rose-600" onClick={() => setToDelete(c)} aria-label={`Delete ${c.name}`}>
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={!!toDelete}
        title={`Delete "${toDelete?.name}"?`}
        message={
          toDelete && count(toDelete.id)
            ? `${count(toDelete.id)} post(s) in this category will become uncategorized. The posts themselves won't be deleted.`
            : 'This category has no posts.'
        }
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete) actions.deleteCategory(toDelete.id)
          if (toDelete?.id === draft.id) {
            setDraft(blank())
            setEditing(false)
          }
          setToDelete(null)
          toast('Category deleted')
        }}
      />
    </div>
  )
}
