import type { CategoryColor } from '../types'

export const CATEGORY_COLORS: CategoryColor[] = ['indigo', 'emerald', 'amber', 'rose', 'sky', 'violet', 'teal', 'orange']

// Full class strings so Tailwind can detect them statically.
export const badgeClass: Record<CategoryColor, string> = {
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/30',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30',
  amber: 'bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/30',
  rose: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/30',
  sky: 'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-400/30',
  violet: 'bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/30',
  teal: 'bg-teal-50 text-teal-700 ring-teal-600/20 dark:bg-teal-500/10 dark:text-teal-300 dark:ring-teal-400/30',
  orange: 'bg-orange-50 text-orange-700 ring-orange-600/20 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-400/30',
}

export const dotClass: Record<CategoryColor, string> = {
  indigo: 'bg-indigo-500', emerald: 'bg-emerald-500', amber: 'bg-amber-500', rose: 'bg-rose-500',
  sky: 'bg-sky-500', violet: 'bg-violet-500', teal: 'bg-teal-500', orange: 'bg-orange-500',
}

export const gradientClass: Record<CategoryColor, string> = {
  indigo: 'from-indigo-500 to-blue-600', emerald: 'from-emerald-500 to-teal-600', amber: 'from-amber-400 to-orange-500',
  rose: 'from-rose-500 to-pink-600', sky: 'from-sky-400 to-cyan-600', violet: 'from-violet-500 to-purple-600',
  teal: 'from-teal-400 to-emerald-600', orange: 'from-orange-400 to-red-500',
}
