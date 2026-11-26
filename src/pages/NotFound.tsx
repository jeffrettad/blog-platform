import { Link } from 'react-router'
import Seo from '../components/Seo'

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-32 text-center">
      <Seo title="Page not found" noIndex />
      <p className="font-mono text-sm font-semibold text-indigo-600">404</p>
      <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-4 text-zinc-600 dark:text-zinc-400">The page you're looking for doesn't exist or may have moved.</p>
      <Link to="/" className="btn-primary mt-8">
        Back to the blog
      </Link>
    </div>
  )
}
