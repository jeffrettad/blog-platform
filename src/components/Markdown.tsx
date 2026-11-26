import { memo } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeSlug from 'rehype-slug'
import rehypeHighlight from 'rehype-highlight'
import { Link } from 'react-router'
import { cx } from '../lib/utils'

const components: Components = {
  a: ({ href = '', children, node: _node, ...rest }) =>
    href.startsWith('/') ? (
      <Link to={href} {...rest}>
        {children}
      </Link>
    ) : href.startsWith('#') ? (
      <a href={href} {...rest}>
        {children}
      </a>
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    ),
  img: ({ alt = '', node: _node, ...rest }) => <img alt={alt} loading="lazy" decoding="async" className="rounded-xl" {...rest} />,
}

function Markdown({ source, className }: { source: string; className?: string }) {
  return (
    <div
      className={cx(
        'prose prose-zinc max-w-none dark:prose-invert',
        'prose-headings:scroll-mt-24 prose-headings:font-semibold prose-headings:tracking-tight',
        'prose-a:text-indigo-600 prose-a:underline-offset-2 hover:prose-a:text-indigo-500 dark:prose-a:text-indigo-400',
        'prose-blockquote:border-l-indigo-500 prose-blockquote:font-serif prose-blockquote:text-xl prose-blockquote:font-normal',
        'prose-img:shadow-sm',
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug, [rehypeHighlight, { detect: true }]]}
        components={components}
      >
        {source}
      </ReactMarkdown>
    </div>
  )
}

export default memo(Markdown)
