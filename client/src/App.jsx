import { useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Navbar } from './components/layout/Navbar'
import { Button } from './components/ui/Button'
import { Container } from './components/ui/Container'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { RegisterPage } from './pages/RegisterPage'
import { ReportIssuePage } from './pages/ReportIssuePage'
import { Hero } from './sections/Hero'
import { getCurrentUser } from './services/authApi'

const DEMO_MESSAGES = {
  'explore-issues': {
    title: 'Explore Issues (Coming Next)',
    description:
      'The interactive issue category exploration section is planned for Stage 1.3.',
  },
  'how-it-works': {
    title: 'How It Works (Coming Soon)',
    description:
      'The step-by-step workflow section for citizens, admins, and field workers will be added after Explore Issues.',
  },
}

function DemoNoticeBanner({ notice, onDismiss }) {
  useEffect(() => {
    if (!notice) return

    const timer = window.setTimeout(onDismiss, 6000)
    return () => window.clearTimeout(timer)
  }, [notice, onDismiss])

  if (!notice) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-lg rounded-2xl border border-brand-200 bg-surface p-4 shadow-[var(--shadow-elevated)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-bold text-ink">{notice.title}</p>
          <p className="text-xs leading-relaxed text-ink-secondary">
            {notice.description}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={onDismiss} aria-label="Dismiss notice">
          Close
        </Button>
      </div>
    </div>
  )
}

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])

  return null
}

function HomePage({ user, isAuthChecking, loginNotice, onDismissLoginNotice }) {
  const [activeNoticeKey, setActiveNoticeKey] = useState(null)

  function handleAction(actionKey) {
    if (DEMO_MESSAGES[actionKey]) {
      onDismissLoginNotice?.()
      setActiveNoticeKey(actionKey)
    }
  }

  function handleDismissNotice() {
    setActiveNoticeKey(null)
    onDismissLoginNotice?.()
  }

  const activeNotice = loginNotice || (activeNoticeKey ? DEMO_MESSAGES[activeNoticeKey] : null)

  return (
    <div className="min-h-svh bg-canvas text-ink">
      <Navbar onAction={handleAction} user={user} isAuthChecking={isAuthChecking} />

      <main>
        <Hero onAction={handleAction} />

        {/* Subtle placeholder note so users know why scrolling stops here in Stage 1.2 */}
        <section className="py-12">
          <Container>
            <div className="rounded-2xl border border-dashed border-border-strong bg-surface p-6 text-center sm:p-8">
              <p className="text-xs font-semibold tracking-wide text-brand-700 uppercase">
                Stage 1.2 Milestone
              </p>
              <p className="mt-2 text-sm text-ink-secondary">
                Navbar and Hero are live. Remaining landing page sections (Explore Issues,
                How It Works, Impact, and Footer) will be added one at a time in upcoming
                tasks.
              </p>
            </div>
          </Container>
        </section>
      </main>

      <DemoNoticeBanner notice={activeNotice} onDismiss={handleDismissNotice} />
    </div>
  )
}

function App() {
  const [currentUser, setCurrentUser] = useState(null)
  const [isAuthChecking, setIsAuthChecking] = useState(true)
  const [loginNotice, setLoginNotice] = useState(null)

  useEffect(() => {
    let isMounted = true

    async function restoreSession() {
      const { ok, data } = await getCurrentUser()
      if (!isMounted) return

      if (ok && data?.user) {
        setCurrentUser(data.user)
      } else {
        setCurrentUser(null)
      }
      setIsAuthChecking(false)
    }

    restoreSession()

    return () => {
      isMounted = false
    }
  }, [])

  function handleLoginSuccess(user) {
    setCurrentUser(user)
    setLoginNotice({
      title: 'Signed in',
      description: user?.name
        ? `Welcome back, ${user.name}! You are signed in as ${user.role}.`
        : 'You are now signed in to CivicTrace.',
    })
  }

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              user={currentUser}
              isAuthChecking={isAuthChecking}
              loginNotice={loginNotice}
              onDismissLoginNotice={() => setLoginNotice(null)}
            />
          }
        />
        <Route path="/login" element={<LoginPage onLoginSuccess={handleLoginSuccess} />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/report"
          element={<ReportIssuePage user={currentUser} isAuthChecking={isAuthChecking} />}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}

export default App
