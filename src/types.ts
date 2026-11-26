export type PostStatus = 'draft' | 'published'

export interface PostSeo {
  metaTitle: string
  metaDescription: string
  focusKeyword: string
  canonicalUrl: string
  noIndex: boolean
}

export interface Post {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  coverImage: string
  categoryId: string | null
  tags: string[]
  status: PostStatus
  featured: boolean
  author: string
  createdAt: string
  updatedAt: string
  publishedAt: string | null
  seo: PostSeo
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string
  color: CategoryColor
}

export type CategoryColor = 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky' | 'violet' | 'teal' | 'orange'

export interface BlogState {
  posts: Post[]
  categories: Category[]
}
