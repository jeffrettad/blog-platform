import type { ComponentType } from 'react'
import { createBrowserRouter } from 'react-router'
import Layout from './components/Layout'
import Home from './pages/Home'
import PostPage from './pages/PostPage'
import CategoryPage from './pages/CategoryPage'
import NotFound from './pages/NotFound'

// Author-only screens are code-split so readers never download the editor.
const lazyPage = (load: () => Promise<{ default: ComponentType }>) => async () => ({ Component: (await load()).default })

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'blog/:slug', element: <PostPage /> },
      { path: 'category/:slug', element: <CategoryPage /> },
      { path: 'tag/:tag', element: <CategoryPage /> },
      { path: 'dashboard', lazy: lazyPage(() => import('./pages/Dashboard')) },
      { path: 'dashboard/categories', lazy: lazyPage(() => import('./pages/Categories')) },
      // A single optional-param route keeps the editor mounted when a new post receives its id.
      { path: 'editor/:id?', lazy: lazyPage(() => import('./pages/Editor')) },
      { path: '*', element: <NotFound /> },
    ],
  },
])
