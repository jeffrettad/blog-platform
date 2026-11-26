import GithubSlugger from 'github-slugger'

export const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36)

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

/** Strip markdown syntax to plain text (good enough for excerpts, counts, and SEO). */
export function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/^\s*([-*+]|\d+\.)\s+/gm, '')
    .replace(/[*_~|]/g, '')
    .replace(/^-{3,}$/gm, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export const wordCount = (md: string) => {
  const text = stripMarkdown(md)
  return text ? text.split(/\s+/).length : 0
}

export const readingTime = (md: string) => Math.max(1, Math.round(wordCount(md) / 225))

export function makeExcerpt(md: string, max = 160): string {
  const text = stripMarkdown(md)
  if (text.length <= max) return text
  return text.slice(0, text.lastIndexOf(' ', max - 1)).replace(/[,.;:!?-]+$/, '') + '…'
}

export function formatDate(iso: string | null, opts: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }) {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('en-US', opts).format(new Date(iso))
}

export interface Heading {
  depth: 2 | 3
  text: string
  id: string
}

/** Extract h2/h3 headings with ids identical to those produced by rehype-slug. */
export function extractHeadings(md: string): Heading[] {
  const slugger = new GithubSlugger()
  const withoutCode = md.replace(/```[\s\S]*?```/g, '')
  const out: Heading[] = []
  for (const line of withoutCode.split('\n')) {
    const m = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line)
    if (!m) continue
    const text = stripMarkdown(m[2])
    const id = slugger.slug(text)
    const depth = m[1].length
    if (depth === 2 || depth === 3) out.push({ depth, text, id })
  }
  return out
}

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

export function downloadFile(filename: string, content: string, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = Object.assign(document.createElement('a'), { href: url, download: filename })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Downscale and re-encode an image file so it fits comfortably in local storage. */
export function compressImage(file: File, maxWidth = 1600, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Please choose an image file'))
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.naturalWidth)
      const canvas = Object.assign(document.createElement('canvas'), {
        width: Math.round(img.naturalWidth * scale),
        height: Math.round(img.naturalHeight * scale),
      })
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/webp', quality))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not read that image'))
    }
    img.src = url
  })
}
