import { Link } from 'react-router-dom'
import { Container } from '../components/ui/Container'

export function NotFoundPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-canvas px-4 py-12 text-ink">
      <Container className="max-w-lg">
        <section
          aria-labelledby="not-found-heading"
          className="rounded-2xl border border-border bg-surface p-8 text-center shadow-[var(--shadow-elevated)] sm:p-10"
        >
          <p className="inline-flex rounded-full border border-brand-200 bg-brand-50 px-3 py-1 font-mono text-xs font-semibold text-brand-800">
            Error 404
          </p>

          <h1
            id="not-found-heading"
            className="mt-4 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl"
          >
            Page not found
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
            The page you are looking for does not exist or the link may be broken.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800"
            >
              Back to Home
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-xl border border-border-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-surface-muted"
            >
              Go to Login
            </Link>
          </div>
        </section>
      </Container>
    </main>
  )
}
