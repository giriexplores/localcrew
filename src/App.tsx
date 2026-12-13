import { useEffect } from 'react'
import { Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { CirclePlus, ClipboardList, Search } from 'lucide-react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import PagePlaceholder from './components/PagePlaceholder'
import Home from './pages/Home'
import NotFound from './pages/NotFound'

/** Resets scroll position whenever the route changes. */
function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

function AppLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-card"
      >
        Skip to content
      </a>
      <ScrollToTop />
      <Navbar />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Home />} />
        <Route
          path="post-request"
          element={
            <PagePlaceholder
              icon={CirclePlus}
              title="Post a Request"
              description="Describe what you need help with, set your budget, and publish it to helpers nearby."
            />
          }
        />
        <Route
          path="browse-requests"
          element={
            <PagePlaceholder
              icon={Search}
              title="Browse Requests"
              description="Discover open requests from customers and offer your assistance."
            />
          }
        />
        <Route
          path="my-activity"
          element={
            <PagePlaceholder
              icon={ClipboardList}
              title="My Activity"
              description="Track the requests you have posted and the jobs you have accepted."
            />
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
