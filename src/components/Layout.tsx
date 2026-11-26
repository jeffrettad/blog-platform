import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { Feather, LayoutDashboard, Menu, Moon, PenSquare, Rss, Sun, X } from 'lucide-react'
import { SITE } from '../config'
import { useBlog } from '../lib/store'
import { cx } from '../lib/utils'
import Toaster from './Toaster'

function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('inkwell:theme', dark ? 'dark' : 'light')
  }, [dark])
  return [dark, () => setDark((d) => !d)] as const
}

const navLink = ({ isActive }: { isActive: boolean }) =>
  cx(
    'rounded-lg px-3 py-2 text-sm font-medium transition',
    isActive
      ? 'text-zinc-900 dark:text-white'
      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white',
  )

export default function Layout() {
  const [dark, toggleTheme] = useTheme()
  const [open, setOpen] = useState(false)
  const { categories } = useBlog()
  const { pathname } = useLocation()
  const isEditor = pathname.startsWith('/editor')

  useEffect(() => setOpen(false), [pathname])

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 btn-primary">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-white/80 backdrop-blur-lg dark:border-zinc-800/70 dark:bg-zinc-950/80">
        <div className={cx('mx-auto flex h-16 items-center gap-4 px-4 sm:px-6', isEditor ? 'max-w-[100rem]' : 'max-w-6xl')}>
          <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight" aria-label={`${SITE.name} home`}>
            <span className="grid size-8 place-items-center rounded-lg bg-indigo-600 text-white shadow-sm">
              <Feather className="size-4" />
            </span>
            <span className="text-lg">{SITE.name}</span>
          </Link>

          <nav className="ml-6 hidden items-center md:flex" aria-label="Primary">
            <NavLink to="/" end className={navLink}>
              Blog
            </NavLink>
            {categories.slice(0, 4).map((c) => (
              <NavLink key={c.id} to={`/category/${c.slug}`} className={navLink}>
                {c.name}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <button onClick={toggleTheme} className="btn-ghost px-2.5" aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
            <Link to="/dashboard" className="btn-ghost hidden sm:inline-flex">
              <LayoutDashboard className="size-4" /> Dashboard
            </Link>
            <Link to="/editor" className="btn-primary hidden sm:inline-flex">
              <PenSquare className="size-4" /> Write
            </Link>
            <button onClick={() => setOpen((o) => !o)} className="btn-ghost px-2.5 md:hidden" aria-label="Toggle menu" aria-expanded={open}>
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {open && (
          <nav className="border-t border-zinc-200 px-4 py-3 md:hidden dark:border-zinc-800" aria-label="Mobile">
            <div className="flex flex-col">
              <NavLink to="/" end className={navLink}>
                Blog
              </NavLink>
              {categories.map((c) => (
                <NavLink key={c.id} to={`/category/${c.slug}`} className={navLink}>
                  {c.name}
                </NavLink>
              ))}
              <NavLink to="/dashboard" className={navLink}>
                Dashboard
              </NavLink>
              <Link to="/editor" className="btn-primary mt-2">
                <PenSquare className="size-4" /> Write a post
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      {!isEditor && (
        <footer className="border-t border-zinc-200 dark:border-zinc-800">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <div className="flex items-center gap-2 font-semibold">
                <Feather className="size-4 text-indigo-600" /> {SITE.name}
              </div>
              <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">{SITE.tagline}.</p>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-zinc-500 dark:text-zinc-400">
              {categories.map((c) => (
                <Link key={c.id} to={`/category/${c.slug}`} className="hover:text-zinc-900 dark:hover:text-white">
                  {c.name}
                </Link>
              ))}
              <Link to="/dashboard" className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-white">
                <Rss className="size-3.5" /> RSS
              </Link>
              <span>© {new Date().getFullYear()} {SITE.name}</span>
            </div>
          </div>
        </footer>
      )}
      <Toaster />
      <ScrollRestoration />
    </div>
  )
}
