import { useSyncExternalStore } from 'react'
import type { BlogState, Category, Post } from '../types'
import { seedState } from './seed'
import { slugify, uid } from './utils'

const KEY = 'inkwell:data:v1'

function load(): BlogState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as BlogState
      if (Array.isArray(parsed.posts) && Array.isArray(parsed.categories)) return parsed
    }
  } catch {
    /* corrupted storage: fall back to seed */
  }
  return seedState()
}

let state: BlogState = load()
const listeners = new Set<() => void>()

function commit(next: BlogState) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch (err) {
    console.error('Could not persist blog data', err)
  }
  listeners.forEach((l) => l())
}

// Keep multiple tabs in sync.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      state = load()
      listeners.forEach((l) => l())
    }
  })
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export const useBlog = () => useSyncExternalStore(subscribe, () => state)
export const getState = () => state

/** Ensure a slug is unique among a list, ignoring the item itself. */
export function uniqueSlug(base: string, taken: { id: string; slug: string }[], selfId?: string) {
  const root = slugify(base) || 'untitled'
  const used = new Set(taken.filter((t) => t.id !== selfId).map((t) => t.slug))
  let slug = root
  for (let i = 2; used.has(slug); i++) slug = `${root}-${i}`
  return slug
}

export function emptyPost(): Post {
  const now = new Date().toISOString()
  return {
    id: uid(),
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    coverImage: '',
    categoryId: null,
    tags: [],
    status: 'draft',
    featured: false,
    author: 'You',
    createdAt: now,
    updatedAt: now,
    publishedAt: null,
    seo: { metaTitle: '', metaDescription: '', focusKeyword: '', canonicalUrl: '', noIndex: false },
  }
}

export const actions = {
  savePost(post: Post): Post {
    const now = new Date().toISOString()
    const saved: Post = {
      ...post,
      slug: uniqueSlug(post.slug || post.title, state.posts, post.id),
      updatedAt: now,
      publishedAt: post.status === 'published' ? (post.publishedAt ?? now) : post.publishedAt,
    }
    const exists = state.posts.some((p) => p.id === post.id)
    // Only one post can hold the homepage feature slot.
    const others = saved.featured ? state.posts.map((p) => (p.featured ? { ...p, featured: false } : p)) : state.posts
    commit({
      ...state,
      posts: exists ? others.map((p) => (p.id === post.id ? saved : p)) : [saved, ...others],
    })
    return saved
  },
  deletePost(id: string) {
    commit({ ...state, posts: state.posts.filter((p) => p.id !== id) })
  },
  duplicatePost(id: string) {
    const src = state.posts.find((p) => p.id === id)
    if (!src) return
    const now = new Date().toISOString()
    const copy: Post = {
      ...src,
      id: uid(),
      title: `${src.title} (copy)`,
      status: 'draft',
      featured: false,
      createdAt: now,
      updatedAt: now,
      publishedAt: null,
      slug: uniqueSlug(`${src.slug}-copy`, state.posts),
    }
    commit({ ...state, posts: [copy, ...state.posts] })
  },
  setStatus(id: string, status: Post['status']) {
    const p = state.posts.find((x) => x.id === id)
    if (p) actions.savePost({ ...p, status })
  },
  saveCategory(cat: Omit<Category, 'slug'> & { slug?: string }): Category {
    const saved: Category = { ...cat, slug: uniqueSlug(cat.slug || cat.name, state.categories, cat.id) }
    const exists = state.categories.some((c) => c.id === cat.id)
    commit({
      ...state,
      categories: exists ? state.categories.map((c) => (c.id === cat.id ? saved : c)) : [...state.categories, saved],
    })
    return saved
  },
  deleteCategory(id: string) {
    commit({
      posts: state.posts.map((p) => (p.categoryId === id ? { ...p, categoryId: null } : p)),
      categories: state.categories.filter((c) => c.id !== id),
    })
  },
  importData(data: BlogState) {
    if (!Array.isArray(data?.posts) || !Array.isArray(data?.categories)) throw new Error('Invalid backup file')
    commit({ posts: data.posts, categories: data.categories })
  },
  reset() {
    commit(seedState())
  },
}

// Selectors
export const publishedPosts = (s: BlogState) =>
  s.posts
    .filter((p) => p.status === 'published')
    .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''))

export const categoryById = (s: BlogState, id: string | null) => s.categories.find((c) => c.id === id) ?? null
