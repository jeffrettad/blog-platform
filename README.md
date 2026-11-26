# Inkwell — Blog Platform

A blogging platform for content creators, built with **React 19**, **TypeScript**, **Tailwind CSS 4** and **Vite**.

## Features

**Writing**
- Markdown editor with a formatting toolbar, live split-view preview and synced scrolling
- Keyboard shortcuts: `Ctrl/⌘+B` bold, `Ctrl/⌘+I` italic, `Ctrl/⌘+K` link, `Ctrl/⌘+S` save
- Lists continue automatically when you press Enter, and native undo still works after toolbar actions
- Image upload: images are downscaled and converted to WebP in the browser
- GitHub Flavored Markdown: tables, task lists, strikethrough, and syntax-highlighted code blocks
- Drafts autosave. Published posts change only when you click **Update**. You get a warning before leaving with unsaved changes.

**Content management**
- Dashboard with stats, status and category filters, search, and actions to publish or unpublish, duplicate and delete posts
- Category management (create, edit, delete) with colors, slugs and descriptions
- Tags, excerpts, cover images, a featured homepage post, and unique slugs generated automatically

**SEO**
- Live SEO score with a 12-point checklist: title and description length, focus keyword placement and density, content length, headings, links and image alt text
- Google search result preview and social card preview
- Per-post meta title, meta description, canonical URL and `noindex`
- Open Graph and Twitter Card tags, plus JSON-LD (`BlogPosting`, `BreadcrumbList`, `WebSite` with `SearchAction`, `CollectionPage`)
- `sitemap.xml` and RSS 2.0 feed generators, plus `robots.txt`

**Reading**
- Article pages with a table of contents that highlights the current section, a reading progress bar, reading time, share buttons, related posts and previous/next links
- Category and tag archive pages, homepage search, dark mode, and a responsive, accessible layout

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build to dist/
npm run preview
```

## Configuration

Edit `src/config.ts` to set the site name, URL, description and Twitter handle. Then update the `Sitemap:` line in `public/robots.txt`.

## Architecture

```
src/
  config.ts            site-wide settings
  types.ts             Post / Category models
  lib/store.ts         state store (useSyncExternalStore) persisted to localStorage
  lib/seo.ts           SEO analyzer and title/description helpers
  lib/feeds.ts         sitemap.xml and RSS builders
  components/          Layout, MarkdownEditor, Markdown renderer, SeoPanel, Seo head tags…
  pages/               Home, PostPage, CategoryPage, Dashboard, Categories, Editor
```

Content is stored in the browser's `localStorage`, so the app runs with no backend. Use **Dashboard → Export backup** to save your content. To make it multi-user, replace the `actions` in `src/lib/store.ts` with API calls. The components only depend on `useBlog()` and `actions`.

**Production SEO note:** this is a client-rendered single-page app. Google renders JavaScript, but social media crawlers don't. For the best results, prerender the public routes (for example with React Router framework mode or `vite-plugin-ssr`), or serve the app through an SSR host. The meta tags are already in place, so they will appear in the prerendered HTML.

Deploy configs for SPA routing are included for Vercel (`vercel.json`) and Netlify (`public/_redirects`).
