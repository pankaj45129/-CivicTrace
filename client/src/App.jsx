import { useEffect, useState } from 'react'
import { Navbar } from './components/layout/Navbar'
import { Button } from './components/ui/Button'
import { Container } from './components/ui/Container'
import { LoginPage } from './pages/LoginPage'
import { Hero } from './sections/Hero'

const DEMO_MESSAGES = {
  report: {
    title: 'Report an Issue (Frontend Demo)',
    description:
      'The interactive reporting form with photo upload and map pin selection will be built in Stage 2. No data is sent to a server yet.',
  },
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

function getInitialView() {
  return window.location.hash === '#login' ? 'login' : 'home'
}

function App() {
  const [currentView, setCurrentView] = useState(getInitialView)
  const [activeNoticeKey, setActiveNoticeKey] = useState(null)

  useEffect(() => {
    function handleHashChange() {
      setCurrentView(window.location.hash === '#login' ? 'login' : 'home')
    }

    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  function navigateTo(view) {
    setActiveNoticeKey(null)
    setCurrentView(view)

    const nextHash = view === 'login' ? '#login' : '#home'
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  function handleAction(actionKey) {
    if (actionKey === 'login') {
      navigateTo('login')
      return
    }

    if (DEMO_MESSAGES[actionKey]) {
      setActiveNoticeKey(actionKey)
    }
  }

  if (currentView === 'login') {
    return <LoginPage onBack={() => navigateTo('home')} />
  }

  return (
    <div className="min-h-svh bg-canvas text-ink">
      <Navbar onAction={handleAction} />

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

      <DemoNoticeBanner
        notice={activeNoticeKey ? DEMO_MESSAGES[activeNoticeKey] : null}
        onDismiss={() => setActiveNoticeKey(null)}
      />
    </div>
  )
}

export default App
