import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Navbar } from '../components/layout/Navbar'
import { Container } from '../components/ui/Container'

const ISSUE_CATEGORIES = [
  'Roads & Potholes',
  'Street Lighting',
  'Water & Drainage',
  'Garbage & Sanitation',
  'Parks & Public Spaces',
  'Other',
]

export function ReportIssuePage({ user }) {
  // Controlled form state
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')

  // Inline validation error messages
  const [titleError, setTitleError] = useState('')
  const [categoryError, setCategoryError] = useState('')
  const [locationError, setLocationError] = useState('')
  const [descriptionError, setDescriptionError] = useState('')

  // Submission state and feedback banner
  const [isLoading, setIsLoading] = useState(false)
  const [noticeType, setNoticeType] = useState('success')
  const [noticeTitle, setNoticeTitle] = useState('')
  const [noticeMessage, setNoticeMessage] = useState('')
  const [needsLogin, setNeedsLogin] = useState(false)
  const [createdIssue, setCreatedIssue] = useState(null)

  function clearNotice() {
    setNoticeTitle('')
    setNoticeMessage('')
    setNeedsLogin(false)
  }

  function handleTitleChange(event) {
    setTitle(event.target.value)
    if (titleError) setTitleError('')
    if (noticeTitle) clearNotice()
  }

  function handleCategoryChange(event) {
    setCategory(event.target.value)
    if (categoryError) setCategoryError('')
    if (noticeTitle) clearNotice()
  }

  function handleLocationChange(event) {
    setLocation(event.target.value)
    if (locationError) setLocationError('')
    if (noticeTitle) clearNotice()
  }

  function handleDescriptionChange(event) {
    setDescription(event.target.value)
    if (descriptionError) setDescriptionError('')
    if (noticeTitle) clearNotice()
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (isLoading) return

    let nextTitleError = ''
    let nextCategoryError = ''
    let nextLocationError = ''
    let nextDescriptionError = ''

    const cleanTitle = title.trim()
    if (!cleanTitle) {
      nextTitleError = 'Please enter a short title for the issue.'
    } else if (cleanTitle.length < 5) {
      nextTitleError = 'Issue title must be at least 5 characters.'
    } else if (cleanTitle.length > 120) {
      nextTitleError = 'Issue title must be 120 characters or fewer.'
    }

    if (!category) {
      nextCategoryError = 'Please select a category.'
    } else if (!ISSUE_CATEGORIES.includes(category)) {
      nextCategoryError = 'Please select a valid issue category.'
    }

    const cleanLocation = location.trim()
    if (!cleanLocation) {
      nextLocationError = 'Please enter the issue location.'
    } else if (cleanLocation.length < 3) {
      nextLocationError = 'Location must be at least 3 characters.'
    } else if (cleanLocation.length > 200) {
      nextLocationError = 'Location must be 200 characters or fewer.'
    }

    const cleanDescription = description.trim()
    if (!cleanDescription) {
      nextDescriptionError = 'Please describe the issue.'
    } else if (cleanDescription.length < 10) {
      nextDescriptionError = 'Description must be at least 10 characters.'
    } else if (cleanDescription.length > 2000) {
      nextDescriptionError = 'Description must be 2000 characters or fewer.'
    }

    setTitleError(nextTitleError)
    setCategoryError(nextCategoryError)
    setLocationError(nextLocationError)
    setDescriptionError(nextDescriptionError)

    if (nextTitleError || nextCategoryError || nextLocationError || nextDescriptionError) {
      clearNotice()
      if (nextTitleError) {
        document.getElementById('issue-title')?.focus()
      } else if (nextCategoryError) {
        document.getElementById('issue-category')?.focus()
      } else if (nextLocationError) {
        document.getElementById('issue-location')?.focus()
      } else {
        document.getElementById('issue-description')?.focus()
      }
      return
    }

    setIsLoading(true)
    clearNotice()
    setCreatedIssue(null)

    try {
      const response = await fetch('/api/issues', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: cleanTitle,
          category,
          location: cleanLocation,
          description: cleanDescription,
        }),
      })

      let data = null
      try {
        data = await response.json()
      } catch {
        data = null
      }

      if (!response.ok) {
        if (data?.errors) {
          setTitleError(data.errors.title || '')
          setCategoryError(data.errors.category || '')
          setLocationError(data.errors.location || '')
          setDescriptionError(data.errors.description || '')
        }

        const isBackendUnavailable =
          response.status === 502 ||
          response.status === 503 ||
          response.status === 504

        setNoticeType('error')
        setNeedsLogin(response.status === 401)
        setNoticeTitle(
          response.status === 401
            ? 'Sign in required'
            : isBackendUnavailable
              ? 'Server unavailable'
              : 'Submission failed',
        )
        setNoticeMessage(
          data?.message ||
            (isBackendUnavailable
              ? 'Could not reach the CivicTrace backend server (make sure `npm run dev` is running inside `server/`).'
              : `Unable to submit your issue (HTTP ${response.status}). Please try again.`),
        )
        return
      }

      setCreatedIssue(data?.issue || null)
      setNoticeType('success')
      setNoticeTitle('Issue reported successfully')
      setNoticeMessage(
        data?.issue?.id
          ? `Your report has been saved with ID ${data.issue.id} and status ${data.issue.status}.`
          : data?.message || 'Your civic issue report has been saved.',
      )

      // Clear form only after backend confirms creation
      setTitle('')
      setCategory('')
      setLocation('')
      setDescription('')
    } catch {
      setNoticeType('error')
      setNoticeTitle('Connection error')
      setNoticeMessage(
        'Could not reach the CivicTrace server. Please make sure the backend is running and try again.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-svh bg-canvas text-ink">
      <Navbar user={user} />

      <main className="py-10 sm:py-14">
        <Container className="max-w-2xl">
          <div className="mb-5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
            >
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M19 12H5" />
                <path d="m12 19-7-7 7-7" />
              </svg>
              <span>Back to Home</span>
            </Link>
          </div>

          <section
            aria-labelledby="report-issue-heading"
            className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-elevated)] sm:p-9"
          >
            <div className="mb-7 space-y-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-600" aria-hidden="true" />
                Citizen Issue Report
              </span>
              <h1
                id="report-issue-heading"
                className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
              >
                Report a Civic Issue
              </h1>
              <p className="text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                Share clear details about a local problem so it can be recorded and tracked
                with status <span className="font-semibold text-ink-secondary">OPEN</span>.
              </p>
            </div>

            {!user && (
              <div className="mb-6 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-900">
                Only signed-in citizens can submit reports. If you are not logged in yet,{' '}
                <Link to="/login" className="font-semibold underline underline-offset-2">
                  sign in here
                </Link>
                .
              </div>
            )}

            <form className="space-y-5" onSubmit={handleSubmit} noValidate>
              {/* Notice Banner */}
              {noticeTitle && (
                <div
                  role={noticeType === 'error' ? 'alert' : 'status'}
                  aria-live="polite"
                  className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
                    noticeType === 'error'
                      ? 'border-status-urgent-dot/35 bg-status-urgent-bg text-status-urgent-fg'
                      : 'border-brand-200 bg-brand-50 text-brand-900'
                  }`}
                >
                  <div className="space-y-1">
                    <p className="font-bold">{noticeTitle}</p>
                    <p className="text-xs leading-relaxed opacity-95">
                      {noticeMessage}{' '}
                      {needsLogin && (
                        <Link
                          to="/login"
                          className="font-semibold underline underline-offset-2"
                        >
                          Go to Login
                        </Link>
                      )}
                    </p>
                    {createdIssue && noticeType === 'success' && (
                      <p className="pt-1 font-mono text-[11px] text-brand-800">
                        Category: {createdIssue.category} &middot; Status:{' '}
                        {createdIssue.status}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={clearNotice}
                    aria-label="Dismiss message"
                    className="rounded-md px-1.5 py-0.5 text-base leading-none transition-colors hover:bg-black/5"
                  >
                    &times;
                  </button>
                </div>
              )}

              {/* Issue Title */}
              <div className="space-y-1.5">
                <label
                  htmlFor="issue-title"
                  className="block text-sm font-semibold text-ink-secondary"
                >
                  Issue title
                </label>
                <input
                  id="issue-title"
                  name="title"
                  type="text"
                  maxLength={120}
                  disabled={isLoading}
                  value={title}
                  onChange={handleTitleChange}
                  placeholder="e.g., Broken streetlight near Main Street park"
                  aria-invalid={Boolean(titleError)}
                  aria-describedby={titleError ? 'issue-title-error' : undefined}
                  className={`h-11 w-full rounded-xl border px-3.5 text-sm text-ink placeholder:text-ink-muted/70 transition-colors outline-none disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-65 ${
                    titleError
                      ? 'border-status-urgent-dot bg-status-urgent-bg/25 focus:ring-3 focus:ring-status-urgent-dot/15'
                      : 'border-border-strong bg-[#fbfdff] hover:border-slate-400 focus:border-brand-600 focus:bg-white focus:ring-3 focus:ring-brand-500/15'
                  }`}
                />
                {titleError && (
                  <p id="issue-title-error" role="alert" className="text-xs font-medium text-status-urgent-fg">
                    {titleError}
                  </p>
                )}
              </div>

              {/* Category */}
              <div className="space-y-1.5">
                <label
                  htmlFor="issue-category"
                  className="block text-sm font-semibold text-ink-secondary"
                >
                  Category
                </label>
                <select
                  id="issue-category"
                  name="category"
                  disabled={isLoading}
                  value={category}
                  onChange={handleCategoryChange}
                  aria-invalid={Boolean(categoryError)}
                  aria-describedby={categoryError ? 'issue-category-error' : undefined}
                  className={`h-11 w-full rounded-xl border px-3.5 text-sm text-ink transition-colors outline-none disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-65 ${
                    categoryError
                      ? 'border-status-urgent-dot bg-status-urgent-bg/25 focus:ring-3 focus:ring-status-urgent-dot/15'
                      : 'border-border-strong bg-[#fbfdff] hover:border-slate-400 focus:border-brand-600 focus:bg-white focus:ring-3 focus:ring-brand-500/15'
                  }`}
                >
                  <option value="">Select a category</option>
                  {ISSUE_CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                {categoryError && (
                  <p id="issue-category-error" role="alert" className="text-xs font-medium text-status-urgent-fg">
                    {categoryError}
                  </p>
                )}
              </div>

              {/* Location */}
              <div className="space-y-1.5">
                <label
                  htmlFor="issue-location"
                  className="block text-sm font-semibold text-ink-secondary"
                >
                  Location
                </label>
                <input
                  id="issue-location"
                  name="location"
                  type="text"
                  maxLength={200}
                  disabled={isLoading}
                  value={location}
                  onChange={handleLocationChange}
                  placeholder="e.g., Near Oak Park east entrance, Sector 4"
                  aria-invalid={Boolean(locationError)}
                  aria-describedby={locationError ? 'issue-location-error' : undefined}
                  className={`h-11 w-full rounded-xl border px-3.5 text-sm text-ink placeholder:text-ink-muted/70 transition-colors outline-none disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-65 ${
                    locationError
                      ? 'border-status-urgent-dot bg-status-urgent-bg/25 focus:ring-3 focus:ring-status-urgent-dot/15'
                      : 'border-border-strong bg-[#fbfdff] hover:border-slate-400 focus:border-brand-600 focus:bg-white focus:ring-3 focus:ring-brand-500/15'
                  }`}
                />
                {locationError && (
                  <p id="issue-location-error" role="alert" className="text-xs font-medium text-status-urgent-fg">
                    {locationError}
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="issue-description"
                    className="block text-sm font-semibold text-ink-secondary"
                  >
                    Description
                  </label>
                  <span className="text-xs text-ink-muted">{description.length}/2000</span>
                </div>
                <textarea
                  id="issue-description"
                  name="description"
                  rows={5}
                  maxLength={2000}
                  disabled={isLoading}
                  value={description}
                  onChange={handleDescriptionChange}
                  placeholder="Describe what happened, how severe it is, and any helpful landmark..."
                  aria-invalid={Boolean(descriptionError)}
                  aria-describedby={descriptionError ? 'issue-description-error' : undefined}
                  className={`w-full resize-y rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted/70 transition-colors outline-none disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-65 ${
                    descriptionError
                      ? 'border-status-urgent-dot bg-status-urgent-bg/25 focus:ring-3 focus:ring-status-urgent-dot/15'
                      : 'border-border-strong bg-[#fbfdff] hover:border-slate-400 focus:border-brand-600 focus:bg-white focus:ring-3 focus:ring-brand-500/15'
                  }`}
                />
                {descriptionError && (
                  <p id="issue-description-error" role="alert" className="text-xs font-medium text-status-urgent-fg">
                    {descriptionError}
                  </p>
                )}
              </div>

              {/* Honest Image Upload Placeholder (not faked) */}
              <div className="rounded-xl border border-dashed border-border-strong bg-surface-muted/60 px-4 py-3.5">
                <p className="text-xs font-semibold text-ink-secondary">
                  Photo attachment (optional &mdash; coming soon)
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  Image upload storage will be added in a future phase. You can submit your
                  issue report without a photo right now.
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                aria-busy={isLoading}
                className="flex h-11.5 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-brand-600 to-brand-700 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 active:brightness-98 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isLoading ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white"
                    />
                    <span>Submitting report&hellip;</span>
                  </>
                ) : (
                  'Submit Issue Report'
                )}
              </button>
            </form>
          </section>
        </Container>
      </main>
    </div>
  )
}
