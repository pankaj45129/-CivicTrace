import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { StatusBadge } from '../components/ui/StatusBadge'

// Clearly labeled sample data for Stage 1.2 UI preview only (no backend connected).
const SAMPLE_ISSUES = [
  {
    id: 'DEMO-104',
    title: 'Water leakage near intersection',
    category: 'Water & Drainage',
    location: 'Sample Street & 4th Ave',
    status: 'urgent',
    note: 'Awaiting field crew dispatch',
    pinClass: 'top-[28%] left-[32%]',
    dotClass: 'bg-status-urgent-dot',
    ringClass: 'ring-status-urgent-bg',
    mapX: 192,
    mapY: 118,
  },
  {
    id: 'DEMO-089',
    title: 'Broken streetlight on walkway',
    category: 'Street Lighting',
    location: 'Oak Park East Path',
    status: 'in_progress',
    note: 'Crew assigned for inspection',
    pinClass: 'top-[48%] left-[64%]',
    dotClass: 'bg-status-progress-dot',
    ringClass: 'ring-status-progress-bg',
    mapX: 384,
    mapY: 202,
  },
  {
    id: 'DEMO-062',
    title: 'Pothole surface patched',
    category: 'Roads & Potholes',
    location: 'Station Road North',
    status: 'resolved',
    note: 'Closed with sample photo note',
    pinClass: 'top-[22%] left-[72%]',
    dotClass: 'bg-status-resolved-dot',
    ringClass: 'ring-status-resolved-bg',
    mapX: 432,
    mapY: 92,
  },
]

const PLATFORM_HIGHLIGHTS = [
  {
    title: 'Photo & Location Pin',
    description: 'Attach evidence with map coordinates in seconds.',
  },
  {
    title: 'Clear Status Trail',
    description: 'Follow every report from intake to resolution.',
  },
  {
    title: 'Three Role Views',
    description: 'Built for citizens, admins, and field workers.',
  },
]

function MapPreview() {
  const [selectedId, setSelectedId] = useState(SAMPLE_ISSUES[1].id)
  const selectedIssue =
    SAMPLE_ISSUES.find((issue) => issue.id === selectedId) ?? SAMPLE_ISSUES[0]

  return (
    <div className="relative rounded-2xl border border-border bg-surface p-3 shadow-[var(--shadow-elevated)] sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-brand-500" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-wide text-ink uppercase">
            Live Map Concept
          </span>
        </div>
        <span className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-800">
          Sample Data Preview
        </span>
      </div>

      {/* Stylized civic map surface built with CSS & SVG — Leaflet arrives in a later stage */}
      <div className="relative h-80 w-full overflow-hidden rounded-xl border border-border bg-surface-muted sm:h-96">
        <svg
          viewBox="0 0 600 420"
          className="h-full w-full"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          {/* Base city block grid */}
          <rect width="600" height="420" fill="#f1f5f9" />

          {/* Green park area */}
          <path
            d="M340 165 Q430 140 495 190 L520 285 Q430 305 350 265 Z"
            fill="#dcfce7"
            stroke="#bbf7d0"
            strokeWidth="2"
          />

          {/* Subtle building footprints */}
          <g fill="#e2e8f0">
            <rect x="35" y="32" width="76" height="48" rx="6" />
            <rect x="130" y="32" width="54" height="48" rx="6" />
            <rect x="235" y="28" width="90" height="54" rx="6" />
            <rect x="360" y="30" width="68" height="46" rx="6" />
            <rect x="465" y="28" width="95" height="52" rx="6" />
            <rect x="42" y="138" width="68" height="62" rx="6" />
            <rect x="128" y="148" width="58" height="52" rx="6" />
            <rect x="232" y="135" width="72" height="66" rx="6" />
            <rect x="38" y="255" width="110" height="46" rx="6" />
            <rect x="232" y="250" width="84" height="55" rx="6" />
            <rect x="40" y="336" width="84" height="50" rx="6" />
            <rect x="144" y="336" width="62" height="50" rx="6" />
            <rect x="352" y="332" width="92" height="52" rx="6" />
            <rect x="468" y="332" width="90" height="52" rx="6" />
          </g>

          {/* Subtle waterway */}
          <path
            d="M-10 315 C110 295 210 340 315 312 C425 282 505 322 620 298"
            fill="none"
            stroke="#bae6fd"
            strokeWidth="16"
            strokeLinecap="round"
          />

          {/* Arterial & secondary roads */}
          <g fill="none" stroke="#ffffff" strokeLinecap="round">
            <path d="M0 108 L600 108" strokeWidth="18" />
            <path d="M0 226 L600 226" strokeWidth="14" />
            <path d="M206 0 L206 420" strokeWidth="18" />
            <path d="M442 0 L442 420" strokeWidth="12" />
            <path d="M332 0 L332 420" strokeWidth="10" />
          </g>

          {/* Subtle road center dashes */}
          <g
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="1.5"
            strokeDasharray="6 8"
          >
            <path d="M0 108 L600 108" />
            <path d="M206 0 L206 420" />
          </g>

          {/* Faint map radius ring following the selected sample report */}
          <circle
            cx={selectedIssue.mapX}
            cy={selectedIssue.mapY}
            r="68"
            fill="rgba(20, 184, 166, 0.09)"
            stroke="rgba(13, 148, 136, 0.35)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            className="transition-all duration-300"
          />
        </svg>

        {/* Interactive sample issue pins */}
        {SAMPLE_ISSUES.map((issue) => {
          const isSelected = issue.id === selectedIssue.id

          return (
            <button
              key={issue.id}
              type="button"
              onClick={() => setSelectedId(issue.id)}
              aria-pressed={isSelected}
              aria-label={`Inspect sample report: ${issue.title} (${issue.id})`}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white shadow-md transition-transform duration-150 cursor-pointer ${issue.pinClass} ${issue.dotClass} ${
                isSelected ? `scale-125 ring-4 ${issue.ringClass} z-20` : 'hover:scale-110 z-10'
              }`}
              data-pin-id={issue.id}
            >
              <span className="sr-only">{issue.title}</span>
              <span className="h-2.5 w-2.5 rounded-full bg-white" aria-hidden="true" />
            </button>
          )
        })}

        {/* Floating selected sample report card */}
        <div className="absolute inset-x-3 bottom-3 z-20 rounded-xl border border-border bg-surface/95 p-3.5 shadow-[var(--shadow-card)] backdrop-blur-sm sm:p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <span className="font-mono font-semibold text-ink-secondary">
                  {selectedIssue.id}
                </span>
                <span aria-hidden="true">&middot;</span>
                <span>{selectedIssue.category}</span>
              </div>
              <h3 className="text-sm font-bold text-ink sm:text-[15px]">
                {selectedIssue.title}
              </h3>
            </div>
            <StatusBadge status={selectedIssue.status} />
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5 text-xs text-ink-muted">
            <span className="truncate">{selectedIssue.location}</span>
            <span className="font-medium text-ink-secondary">{selectedIssue.note}</span>
          </div>
        </div>
      </div>

      <p className="mt-2.5 px-1 text-center text-xs text-ink-muted sm:text-left">
        Interactive mockup: click a map pin to inspect a sample civic report.
      </p>
    </div>
  )
}

export function Hero({ onAction }) {
  const navigate = useNavigate()

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-border bg-canvas pt-10 pb-16 sm:pt-14 sm:pb-24 lg:pt-20 lg:pb-28"
    >
      {/* Subtle ambient background accent */}
      <div
        className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-brand-100/50 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 -left-24 h-80 w-80 rounded-full bg-status-reported-bg/50 blur-3xl"
        aria-hidden="true"
      />

      <Container className="relative">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left column: headline, copy, CTAs, and capability highlights */}
          <div className="space-y-7 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-600" aria-hidden="true" />
              Independent pilot platform &middot; Frontend demo
            </div>

            <div className="space-y-4">
              <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
                Report local issues.{' '}
                <span className="text-brand-700">Track every fix</span> to completion.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
                CivicTrace brings citizens, administrators, and field workers onto one
                shared timeline &mdash; turning potholes, broken streetlights, and water
                leaks into transparent, verifiable resolutions.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/report')}
              >
                Report an Issue
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => onAction?.('explore-issues')}
              >
                Explore Issues
              </Button>
            </div>

            <dl className="grid gap-4 border-t border-border pt-6 sm:grid-cols-3">
              {PLATFORM_HIGHLIGHTS.map((item) => (
                <div key={item.title} className="space-y-1">
                  <dt className="text-sm font-bold text-ink">{item.title}</dt>
                  <dd className="text-xs leading-relaxed text-ink-muted">
                    {item.description}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right column: interactive map preview */}
          <div className="lg:col-span-6">
            <MapPreview />
          </div>
        </div>
      </Container>
    </section>
  )
}
