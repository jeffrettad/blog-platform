import { NavLink } from 'react-router'
import { FileText, FolderTree } from 'lucide-react'
import { cx } from '../lib/utils'

export default function DashboardNav() {
  const tab = ({ isActive }: { isActive: boolean }) =>
    cx(
      '-mb-px inline-flex items-center gap-2 border-b-2 px-1 pb-3 text-sm font-medium transition',
      isActive
        ? 'border-indigo-600 text-zinc-900 dark:border-indigo-400 dark:text-white'
        : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-white',
    )
  return (
    <nav className="mt-8 flex gap-6 border-b border-zinc-200 dark:border-zinc-800" aria-label="Dashboard sections">
      <NavLink to="/dashboard" end className={tab}>
        <FileText className="size-4" /> Posts
      </NavLink>
      <NavLink to="/dashboard/categories" className={tab}>
        <FolderTree className="size-4" /> Categories
      </NavLink>
    </nav>
  )
}
