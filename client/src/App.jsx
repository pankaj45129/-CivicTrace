import { Button } from './components/ui/Button'
import { Container } from './components/ui/Container'
import { StatusBadge } from './components/ui/StatusBadge'

const BRAND_SWATCHES = [
  { name: 'brand-50', className: 'bg-brand-50', text: 'text-ink' },
  { name: 'brand-100', className: 'bg-brand-100', text: 'text-ink' },
  { name: 'brand-500', className: 'bg-brand-500', text: 'text-white' },
  { name: 'brand-700', className: 'bg-brand-700', text: 'text-white' },
  { name: 'brand-900', className: 'bg-brand-900', text: 'text-white' },
]

const NEUTRAL_SWATCHES = [
  { name: 'canvas', className: 'bg-canvas border border-border', text: 'text-ink' },
  { name: 'surface', className: 'bg-surface border border-border', text: 'text-ink' },
  { name: 'surface-muted', className: 'bg-surface-muted', text: 'text-ink' },
  { name: 'ink-muted', className: 'bg-ink-muted', text: 'text-white' },
  { name: 'ink', className: 'bg-ink', text: 'text-white' },
]

function SwatchRow({ title, swatches }) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-ink-secondary">{title}</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {swatches.map((swatch) => (
          <div
            key={swatch.name}
            className={`flex h-20 items-end rounded-xl p-3 font-mono text-xs font-medium ${swatch.className} ${swatch.text}`}
          >
            {swatch.name}
          </div>
        ))}
      </div>
    </div>
  )
}

function App() {
  return (
    <div className="min-h-svh bg-canvas py-12 text-ink">
      <Container className="space-y-10">
        <header className="space-y-3 border-b border-border pb-8">
          <div className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800 border border-brand-200">
            Stage 1.1 &middot; Design System Preview (Temporary)
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            CivicTrace Design Foundations
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">
            These tokens and reusable UI primitives power our upcoming landing page,
            dashboards, and issue tracking views. Demo preview only &mdash; no backend
            is connected yet.
          </p>
        </header>

        <section
          aria-labelledby="palette-heading"
          className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] space-y-6"
        >
          <h2 id="palette-heading" className="text-xl font-bold">
            Color Tokens
          </h2>
          <SwatchRow title="Brand — Civic Teal" swatches={BRAND_SWATCHES} />
          <SwatchRow title="Neutrals — Slate" swatches={NEUTRAL_SWATCHES} />
        </section>

        <div className="grid gap-6 md:grid-cols-2">
          <section
            aria-labelledby="buttons-heading"
            className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] space-y-5"
          >
            <h2 id="buttons-heading" className="text-xl font-bold">
              Buttons
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary">Report an Issue</Button>
              <Button variant="secondary">Track Reports</Button>
              <Button variant="ghost">Learn More</Button>
              <Button variant="danger">Flag Urgent</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
              <Button disabled>Disabled</Button>
            </div>
          </section>

          <section
            aria-labelledby="badges-heading"
            className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] space-y-5"
          >
            <h2 id="badges-heading" className="text-xl font-bold">
              Issue Status Badges
            </h2>
            <p className="text-sm text-ink-muted">
              Consistent semantic colors representing the issue lifecycle across all roles.
            </p>
            <div className="flex flex-wrap gap-3">
              <StatusBadge status="reported" />
              <StatusBadge status="in_progress" />
              <StatusBadge status="resolved" />
              <StatusBadge status="urgent" />
            </div>
            <div className="rounded-xl border border-border bg-canvas p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink">
                  Demo: Broken streetlight near Oak Park
                </span>
                <StatusBadge status="in_progress" />
              </div>
              <p className="text-xs text-ink-muted">
                Sample UI card surface &middot; Not connected to real data
              </p>
            </div>
          </section>
        </div>
      </Container>
    </div>
  )
}

export default App
