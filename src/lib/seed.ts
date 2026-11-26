import type { BlogState, Category, Post } from '../types'

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString()
const cover = (seed: string) => `https://picsum.photos/seed/${seed}/1600/900`

const categories: Category[] = [
  { id: 'cat-dev', name: 'Development', slug: 'development', description: 'Practical guides on building for the modern web.', color: 'indigo' },
  { id: 'cat-design', name: 'Design', slug: 'design', description: 'Interfaces, typography and the craft of making things clear.', color: 'rose' },
  { id: 'cat-writing', name: 'Writing', slug: 'writing', description: 'Notes on the habit, process and business of writing.', color: 'amber' },
  { id: 'cat-growth', name: 'Growth & SEO', slug: 'growth-seo', description: 'Getting your work found by the people who need it.', color: 'emerald' },
]

type SeedPost = Pick<Post, 'title' | 'slug' | 'excerpt' | 'content' | 'categoryId' | 'tags'> &
  Partial<Post> & { age: number; keyword: string; metaDescription: string }

const seedPosts: SeedPost[] = [
  {
    title: 'A Practical Guide to Technical SEO for Blogs',
    slug: 'technical-seo-for-blogs',
    keyword: 'technical seo',
    categoryId: 'cat-growth',
    tags: ['seo', 'performance', 'metadata'],
    featured: true,
    age: 2,
    excerpt: 'Great writing deserves to be found. Here is the technical SEO checklist we use on every post, from metadata to structured data.',
    metaDescription:
      'A practical technical SEO checklist for bloggers: titles, meta descriptions, canonical URLs, structured data, sitemaps and Core Web Vitals.',
    content: `Great writing deserves to be found. **Technical SEO** is the set of unglamorous fundamentals that make sure search engines can discover, understand and rank your posts. None of it replaces good content, but all of it helps good content win.

## Start with titles and descriptions

Your title tag is the single most important on-page signal. Keep it between 50 and 60 characters, lead with the topic, and make it something a human would want to click.

The meta description doesn't directly affect ranking, but it heavily influences click-through rate. Treat it as ad copy: 120–160 characters, a clear promise, and the focus keyword where it reads naturally.

> Write for people first. Search engines have spent two decades learning to reward exactly that.

## Use clean, descriptive URLs

A good slug is short, lowercase and hyphenated:

- \`/blog/technical-seo-for-blogs\` ✅
- \`/blog/post?id=8472&ref=nav\` ❌

Once a post is published, avoid changing its slug. If you must, set up a 301 redirect.

## Canonical URLs prevent duplicate content

If you syndicate a post to Medium or Dev.to, set the canonical URL to point back at your original. That tells search engines which version deserves the credit.

\`\`\`html
<link rel="canonical" href="https://example.com/blog/technical-seo-for-blogs" />
\`\`\`

## Add structured data

JSON-LD structured data helps search engines understand that a page is an article, who wrote it and when. It's also how you become eligible for rich results.

\`\`\`json
{
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "headline": "A Practical Guide to Technical SEO for Blogs",
  "datePublished": "2026-11-24"
}
\`\`\`

## Ship a sitemap and RSS feed

A sitemap lists every URL you want indexed; an RSS feed lets readers and aggregators follow along. Inkwell generates both from the dashboard.

## Performance is a ranking factor

Core Web Vitals measure loading (LCP), interactivity (INP) and visual stability (CLS). The quick wins:

| Metric | Target | Quick win |
| --- | --- | --- |
| LCP | < 2.5s | Compress and lazy-load images |
| INP | < 200ms | Ship less JavaScript |
| CLS | < 0.1 | Reserve space for images and embeds |

## The checklist

- [x] Unique title, 50–60 characters
- [x] Meta description, 120–160 characters
- [x] Descriptive slug containing the keyword
- [x] At least two H2 subheadings
- [x] Alt text on every image
- [ ] Internal links to two related posts

Get these right once, bake them into your workflow, and every future post benefits. For more on structure, read our guide to [writing scannable posts](/blog/writing-for-the-web).`,
  },
  {
    title: 'Writing for the Web: How to Make Posts People Actually Finish',
    slug: 'writing-for-the-web',
    keyword: 'writing for the web',
    categoryId: 'cat-writing',
    tags: ['writing', 'readability', 'craft'],
    age: 6,
    excerpt: 'Most readers scan before they read. Structure your posts so skimmers become readers and readers become subscribers.',
    metaDescription:
      'Writing for the web means writing for scanners. Learn how to structure headlines, paragraphs and lists so readers finish your posts.',
    content: `Writing for the web is different from writing for print. Online, readers arrive with a question, scan for an answer, and leave the moment they suspect you won't give it to them.

## Lead with the point

Put your conclusion first. The inverted pyramid—most important information at the top—was invented for newspapers, but it's even more valuable on a screen.

## Make it scannable

- Use **descriptive subheadings** that work as a table of contents.
- Keep paragraphs to two to four sentences.
- Bold the one phrase per section you'd want a skimmer to see.
- Use lists for anything with three or more parallel items.

## Cut ruthlessly

Every sentence should earn its place. A useful exercise: after your first draft, cut 20% of the words without losing a single idea.

> "I didn't have time to write a short letter, so I wrote a long one instead." — Blaise Pascal

## Write like you talk

Use *you* and *we*. Prefer short words. Read your draft out loud; anywhere you stumble, your reader will too.

## End with a next step

Tell readers what to do now: try the technique, read a related post, or subscribe. A post without an ending is a conversation that just stops.`,
  },
  {
    title: 'Designing a Typographic Scale That Feels Effortless',
    slug: 'designing-a-typographic-scale',
    keyword: 'typographic scale',
    categoryId: 'cat-design',
    tags: ['typography', 'design systems', 'css'],
    age: 11,
    excerpt: 'A good type scale is invisible: it just makes everything look right. Here is how to build one from first principles.',
    metaDescription:
      'Learn how to build a typographic scale using modular ratios, fluid sizing with CSS clamp(), and sensible line heights for long-form reading.',
    content: `A good typographic scale is invisible. Readers never notice it—they just find the page calm, ordered and easy to read.

## Pick a ratio

A modular scale multiplies a base size by a fixed ratio. Common choices:

| Ratio | Name | Feels |
| --- | --- | --- |
| 1.125 | Major second | Subtle, dense UIs |
| 1.25 | Major third | Balanced, great for blogs |
| 1.333 | Perfect fourth | Editorial, expressive |

## Make it fluid

Use \`clamp()\` so headings grow with the viewport without media queries:

\`\`\`css
h1 {
  font-size: clamp(2rem, 1.4rem + 2.5vw, 3.5rem);
  line-height: 1.1;
  letter-spacing: -0.02em;
}
\`\`\`

## Line height and measure

Body text reads best at a line height around 1.6–1.75 and a measure of 60–75 characters. Headings want tighter leading—1.1 to 1.3.

## Limit your weights

Two typefaces and three weights are plenty. Constraint is what makes a system feel intentional.`,
  },
  {
    title: 'Building a Markdown Editor in React',
    slug: 'markdown-editor-in-react',
    keyword: 'markdown editor',
    categoryId: 'cat-dev',
    tags: ['react', 'markdown', 'tutorial'],
    age: 17,
    excerpt: 'A walkthrough of the pieces behind a delightful writing experience: a toolbar, keyboard shortcuts and live preview.',
    metaDescription:
      'Build a markdown editor in React with a formatting toolbar, keyboard shortcuts, live preview and syntax highlighting using react-markdown.',
    content: `A great markdown editor gets out of the way. In this post we'll walk through the core pieces that power the editor you're probably using right now.

## Rendering markdown safely

\`react-markdown\` converts markdown to React elements without ever using \`dangerouslySetInnerHTML\`, which means no XSS by default.

\`\`\`tsx
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export function Preview({ source }: { source: string }) {
  return <Markdown remarkPlugins={[remarkGfm]}>{source}</Markdown>
}
\`\`\`

## Wrapping the selection

Toolbar buttons work by reading \`selectionStart\` and \`selectionEnd\` from the textarea, wrapping that range, and restoring the cursor:

\`\`\`ts
function wrap(el: HTMLTextAreaElement, before: string, after = before) {
  const { selectionStart: s, selectionEnd: e, value } = el
  const next = value.slice(0, s) + before + value.slice(s, e) + after + value.slice(e)
  return { next, cursor: [s + before.length, e + before.length] }
}
\`\`\`

## Keyboard shortcuts

Writers live on the keyboard. Support the classics—**Ctrl+B**, *Ctrl+I*, and Ctrl+K for links—and nobody needs to reach for the mouse.

## Split view

Side-by-side editing and preview is the sweet spot on desktop; on mobile, tabs work better. Let the writer choose.`,
  },
  {
    title: 'The Five-Minute Daily Writing Habit',
    slug: 'five-minute-writing-habit',
    keyword: 'writing habit',
    categoryId: 'cat-writing',
    tags: ['habits', 'productivity'],
    age: 24,
    excerpt: 'You do not need a free afternoon to write. You need five minutes and a ridiculously small goal.',
    metaDescription:
      'Build a daily writing habit in five minutes a day. Small goals, consistent cues and a forgiving system beat motivation every time.',
    content: `Most people who want to write more are waiting for a free afternoon. It never comes. A daily **writing habit** built on five minutes beats a perfect afternoon that never happens.

## Make the goal embarrassingly small

Five minutes, or one paragraph. That's it. The goal isn't output—it's showing up. On good days you'll keep going; on bad days, you still win.

## Attach it to something you already do

Write right after your first coffee, or right before you open email. An existing routine is the strongest cue you have.

## Keep a running draft

Don't start from a blank page. Keep one document of half-formed ideas and pick up wherever you left off.

## Never miss twice

You'll miss a day. Everyone does. The rule is simply: never miss two in a row.`,
  },
  {
    title: 'Dark Mode Done Right',
    slug: 'dark-mode-done-right',
    keyword: 'dark mode',
    categoryId: 'cat-design',
    tags: ['css', 'accessibility', 'ui'],
    age: 33,
    excerpt: 'Dark mode is more than inverting colors. Contrast, elevation and color saturation all need a second look.',
    metaDescription:
      'Dark mode done right: how to choose backgrounds, maintain contrast, desaturate accent colors and respect user preferences in CSS.',
    content: `Dark mode is more than swapping white for black. Done carelessly it causes eye strain and makes interfaces feel flat.

## Avoid pure black

Use a very dark gray like \`#09090b\` instead of \`#000\`. Pure black against white text creates harsh halos for many readers.

## Show elevation with lightness

In light mode, shadows communicate depth. In dark mode, shadows disappear—so use slightly lighter surfaces for raised elements.

## Desaturate your accents

Saturated colors vibrate on dark backgrounds. Shift accents a step lighter and a little less saturated.

## Respect the system setting

\`\`\`css
@media (prefers-color-scheme: dark) {
  :root { color-scheme: dark; }
}
\`\`\`

Then let people override it, and remember their choice.`,
  },
  {
    title: 'Draft: Ideas for an Interview Series',
    slug: 'interview-series-ideas',
    keyword: '',
    categoryId: null,
    tags: ['ideas'],
    status: 'draft',
    age: 1,
    excerpt: '',
    metaDescription: '',
    content: `## People to reach out to

- An indie type designer
- A developer who writes documentation full-time
- A newsletter writer with 10k+ subscribers

## Questions

1. What does your first hour of work look like?
2. What tool would you never give up?`,
  },
]

export function seedState(): BlogState {
  const posts: Post[] = seedPosts.map(({ age, keyword, metaDescription, ...p }, i) => {
    const date = daysAgo(age)
    const status = p.status ?? 'published'
    return {
      id: `post-${i + 1}`,
      coverImage: status === 'published' ? cover(p.slug) : '',
      featured: false,
      author: 'Ava Thompson',
      status,
      createdAt: date,
      updatedAt: date,
      publishedAt: status === 'published' ? date : null,
      ...p,
      seo: { metaTitle: '', metaDescription, focusKeyword: keyword, canonicalUrl: '', noIndex: false },
    }
  })
  return { posts, categories }
}
