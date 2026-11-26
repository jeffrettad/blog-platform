import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import {
  Bold,
  Code,
  Columns2,
  Eye,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link as LinkIcon,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  PenLine,
  Quote,
  SquareCode,
  Strikethrough,
  Table,
} from 'lucide-react'
import Markdown from './Markdown'
import { compressImage, cx, readingTime, wordCount } from '../lib/utils'
import { toast } from '../lib/toast'

export type EditorMode = 'write' | 'split' | 'preview'

interface Props {
  value: string
  onChange: (value: string) => void
  mode: EditorMode
  onModeChange: (mode: EditorMode) => void
}

/**
 * Replace the selection using execCommand when available so native undo/redo
 * keeps working; fall back to a direct value update.
 */
function replaceRange(el: HTMLTextAreaElement, start: number, end: number, text: string, onChange: (v: string) => void) {
  el.focus()
  el.setSelectionRange(start, end)
  const ok = document.execCommand?.('insertText', false, text)
  if (!ok) onChange(el.value.slice(0, start) + text + el.value.slice(end))
}

export default function MarkdownEditor({ value, onChange, mode, onModeChange }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const wrap = (before: string, after = before, placeholder = 'text') => {
    const el = ref.current
    if (!el) return
    const { selectionStart: s, selectionEnd: e } = el
    const selected = el.value.slice(s, e) || placeholder
    replaceRange(el, s, e, before + selected + after, onChange)
    requestAnimationFrame(() => el.setSelectionRange(s + before.length, s + before.length + selected.length))
  }

  const prefixLines = (prefix: string | ((i: number) => string)) => {
    const el = ref.current
    if (!el) return
    const v = el.value
    const lineStart = v.lastIndexOf('\n', el.selectionStart - 1) + 1
    let lineEnd = v.indexOf('\n', el.selectionEnd)
    if (lineEnd === -1) lineEnd = v.length
    const lines = v.slice(lineStart, lineEnd).split('\n')
    const make = typeof prefix === 'function' ? prefix : () => prefix
    const allHave = lines.every((l, i) => l.startsWith(make(i)))
    const next = lines.map((l, i) => (allHave ? l.slice(make(i).length) : make(i) + l.replace(/^(#{1,6}\s|>\s|[-*]\s(\[[ x]\]\s)?|\d+\.\s)/, ''))).join('\n')
    replaceRange(el, lineStart, lineEnd, next, onChange)
  }

  const insertBlock = (block: string) => {
    const el = ref.current
    if (!el) return
    const { selectionStart: s, selectionEnd: e, value: v } = el
    const pre = s > 0 && v[s - 1] !== '\n' ? '\n\n' : s > 1 && v[s - 2] !== '\n' ? '\n' : ''
    replaceRange(el, s, e, pre + block + '\n', onChange)
  }

  const insertLink = () => {
    const el = ref.current
    if (!el) return
    const selected = el.value.slice(el.selectionStart, el.selectionEnd)
    const url = window.prompt('Link URL', 'https://')
    if (!url) return
    replaceRange(el, el.selectionStart, el.selectionEnd, `[${selected || 'link text'}](${url})`, onChange)
  }

  const onImage = async (file?: File) => {
    if (!file) return
    try {
      const data = await compressImage(file, 1400, 0.8)
      const alt = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ')
      insertBlock(`![${alt}](${data})`)
      toast('Image inserted. Edit the alt text in brackets to describe it.', 'info')
    } catch (err) {
      toast((err as Error).message, 'error')
    }
  }

  const tools: ({ icon: ReactNode; label: string; run: () => void } | 'sep')[] = [
    { icon: <Heading2 className="size-4" />, label: 'Heading 2', run: () => prefixLines('## ') },
    { icon: <Heading3 className="size-4" />, label: 'Heading 3', run: () => prefixLines('### ') },
    'sep',
    { icon: <Bold className="size-4" />, label: 'Bold (Ctrl+B)', run: () => wrap('**') },
    { icon: <Italic className="size-4" />, label: 'Italic (Ctrl+I)', run: () => wrap('_') },
    { icon: <Strikethrough className="size-4" />, label: 'Strikethrough', run: () => wrap('~~') },
    { icon: <Code className="size-4" />, label: 'Inline code', run: () => wrap('`', '`', 'code') },
    'sep',
    { icon: <List className="size-4" />, label: 'Bulleted list', run: () => prefixLines('- ') },
    { icon: <ListOrdered className="size-4" />, label: 'Numbered list', run: () => prefixLines((i) => `${i + 1}. `) },
    { icon: <ListChecks className="size-4" />, label: 'Task list', run: () => prefixLines('- [ ] ') },
    { icon: <Quote className="size-4" />, label: 'Quote', run: () => prefixLines('> ') },
    'sep',
    { icon: <LinkIcon className="size-4" />, label: 'Link (Ctrl+K)', run: insertLink },
    { icon: <ImagePlus className="size-4" />, label: 'Upload image', run: () => fileRef.current?.click() },
    { icon: <SquareCode className="size-4" />, label: 'Code block', run: () => insertBlock('```ts\n// code\n```') },
    {
      icon: <Table className="size-4" />,
      label: 'Table',
      run: () => insertBlock('| Column | Column |\n| --- | --- |\n| Cell | Cell |'),
    },
    { icon: <Minus className="size-4" />, label: 'Divider', run: () => insertBlock('---') },
  ]

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const mod = e.metaKey || e.ctrlKey
    if (mod && e.key.toLowerCase() === 'b') (e.preventDefault(), wrap('**'))
    else if (mod && e.key.toLowerCase() === 'i') (e.preventDefault(), wrap('_'))
    else if (mod && e.key.toLowerCase() === 'k') (e.preventDefault(), insertLink())
    else if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault()
      const el = e.currentTarget
      replaceRange(el, el.selectionStart, el.selectionEnd, '  ', onChange)
    } else if (e.key === 'Enter' && !e.shiftKey) {
      // Continue lists automatically.
      const el = e.currentTarget
      const v = el.value
      const lineStart = v.lastIndexOf('\n', el.selectionStart - 1) + 1
      const line = v.slice(lineStart, el.selectionStart)
      const m = /^(\s*)([-*]\s\[[ x]\]\s|[-*]\s|(\d+)\.\s|>\s)(.*)$/.exec(line)
      if (!m) return
      e.preventDefault()
      if (!m[4].trim()) {
        replaceRange(el, lineStart, el.selectionStart, '', onChange) // empty item ends the list
        return
      }
      const marker = m[3] ? `${Number(m[3]) + 1}. ` : m[2].replace('[x]', '[ ]')
      replaceRange(el, el.selectionStart, el.selectionEnd, `\n${m[1]}${marker}`, onChange)
    }
  }

  const syncScroll = () => {
    const el = ref.current
    const pv = previewRef.current
    if (!el || !pv || mode !== 'split') return
    const ratio = el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)
    pv.scrollTop = ratio * (pv.scrollHeight - pv.clientHeight)
  }

  const modes: { id: EditorMode; label: string; icon: ReactNode; cls?: string }[] = [
    { id: 'write', label: 'Write', icon: <PenLine className="size-3.5" /> },
    { id: 'split', label: 'Split', icon: <Columns2 className="size-3.5" />, cls: 'hidden lg:inline-flex' },
    { id: 'preview', label: 'Preview', icon: <Eye className="size-3.5" /> },
  ]

  return (
    <div className="card flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200 px-2 py-1.5 dark:border-zinc-800">
        <div className={cx('flex flex-wrap items-center', mode === 'preview' && 'pointer-events-none opacity-40')} role="toolbar" aria-label="Formatting">
          {tools.map((t, i) =>
            t === 'sep' ? (
              <span key={i} className="mx-1 h-5 w-px bg-zinc-200 dark:bg-zinc-800" />
            ) : (
              <button
                key={t.label}
                type="button"
                title={t.label}
                aria-label={t.label}
                onMouseDown={(e) => e.preventDefault()}
                onClick={t.run}
                className="grid size-8 place-items-center rounded-md text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                {t.icon}
              </button>
            ),
          )}
        </div>
        <div className="ml-auto flex rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-800" role="tablist" aria-label="Editor view">
          {modes.map((m) => (
            <button
              key={m.id}
              role="tab"
              aria-selected={mode === m.id}
              onClick={() => onModeChange(m.id)}
              className={cx(
                'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition',
                m.cls,
                mode === m.id
                  ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-950 dark:text-white'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white',
              )}
            >
              {m.icon}
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className={cx('grid min-h-0 flex-1', mode === 'split' && 'lg:grid-cols-2')}>
        <textarea
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          onScroll={syncScroll}
          placeholder={'Start writing in markdown…\n\n## A subheading\n\nUse the toolbar or shortcuts like Ctrl+B, Ctrl+I and Ctrl+K.'}
          spellCheck
          aria-label="Post content (markdown)"
          className={cx(
            'min-h-[28rem] w-full resize-none bg-transparent p-6 font-mono text-[0.9rem] leading-7 text-zinc-800 outline-none placeholder:text-zinc-400 dark:text-zinc-200',
            mode === 'preview' && 'hidden',
            mode === 'split' && 'lg:border-r lg:border-zinc-200 lg:dark:border-zinc-800',
          )}
        />
        {mode !== 'write' && (
          <div ref={previewRef} className={cx('min-h-[28rem] overflow-y-auto p-6 sm:p-8', mode === 'split' && 'hidden lg:block')}>
            {value.trim() ? (
              <Markdown source={value} />
            ) : (
              <p className="text-sm text-zinc-400">Nothing to preview yet.</p>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 border-t border-zinc-200 px-4 py-2 text-xs text-zinc-500 dark:border-zinc-800">
        <span>{wordCount(value).toLocaleString()} words</span>
        <span>{value.length.toLocaleString()} characters</span>
        <span>{readingTime(value)} min read</span>
        <span className="ml-auto hidden sm:inline">Markdown · GitHub Flavored</span>
      </div>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => (onImage(e.target.files?.[0]), (e.target.value = ''))} />
    </div>
  )
}
