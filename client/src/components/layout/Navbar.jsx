import { useEffect, useState } from 'react'
import { Button } from '../ui/Button'
import { Container } from '../ui/Container'

const NAV_LINKS = [
  { label: 'Home', href: '#home', sectionId: 'home' },
  { label: 'Explore Issues', href: '#explore-issues', sectionId: 'explore-issues' },
  { label: 'How It Works', href: '#how-it-works', sectionId: 'how-it-works' },
]

function BrandLogo() {
  return (
    <a
      href="#home"
      className="inline-flex items-center gap-2.5 rounded-lg text-ink transition-opacity hover:opacity-90"
    >
      <span
        className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11Z" />
          <circle cx="12" cy="10" r="2.2" />
        </svg>
      </span>
      <span className="font-display text-lg font-extrabold tracking-tight">
        Civic<span className="text-brand-700">Trace</span>
      </span>
    </a>
  )
}

function MenuIcon({ isOpen }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {isOpen ? (
        <>
          <line x1="6" y1="6" x2="18" y2="18" />
          <line x1="18" y1="6" x2="6" y2="18" />
        </>
      ) : (
        <>
          <line x1="4" y1="7" x2="20" y2="7" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="17" x2="20" y2="17" />
        </>
      )}
    </svg>
  )
}

export function Navbar({ onAction }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  useEffect(() => {
    if (!isMenuOpen) return

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  function handleNavClick(event, link) {
    setIsMenuOpen(false)

    // Scroll natively when the target section exists; otherwise show demo feedback.
    const target = document.getElementById(link.sectionId)
    if (!target && onAction) {
      event.preventDefault()
      onAction(link.sectionId)
    }
  }

  function handleButtonAction(action) {
    setIsMenuOpen(false)
    if (onAction) {
      onAction(action)
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur-md">
      <Container>
        <div className="flex h-16 items-center justify-between gap-4">
          <BrandLogo />

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(event) => handleNavClick(event, link)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <Button variant="ghost" size="sm" onClick={() => handleButtonAction('login')}>
              Login
            </Button>
            <Button variant="primary" size="sm" onClick={() => handleButtonAction('report')}>
              Report an Issue
            </Button>
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink md:hidden"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setIsMenuOpen((prev) => !prev)}
          >
            <MenuIcon isOpen={isMenuOpen} />
          </button>
        </div>
      </Container>

      {isMenuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-border bg-surface md:hidden"
        >
          <Container className="py-4">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(event) => handleNavClick(event, link)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
              <Button
                variant="secondary"
                size="md"
                className="w-full"
                onClick={() => handleButtonAction('login')}
              >
                Login
              </Button>
              <Button
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => handleButtonAction('report')}
              >
                Report an Issue
              </Button>
            </div>
          </Container>
        </div>
      )}
    </header>
  )
}
