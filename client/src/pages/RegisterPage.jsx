import { useState } from 'react'
import { Link } from 'react-router-dom'
import './LoginPage.css'

// Basic regex to check email format such as name@example.com
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function RegisterPage() {
  // Input values stored in React state
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // Validation error messages (empty string means no error)
  const [fullNameError, setFullNameError] = useState('')
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [confirmPasswordError, setConfirmPasswordError] = useState('')

  // Submission state and backend feedback banner
  const [isLoading, setIsLoading] = useState(false)
  const [noticeType, setNoticeType] = useState('success')
  const [noticeTitle, setNoticeTitle] = useState('')
  const [noticeMessage, setNoticeMessage] = useState('')

  function clearNotice() {
    setNoticeTitle('')
    setNoticeMessage('')
  }

  function handleFullNameChange(event) {
    setFullName(event.target.value)
    if (fullNameError) setFullNameError('')
    if (noticeTitle) clearNotice()
  }

  function handleEmailChange(event) {
    setEmail(event.target.value)
    if (emailError) setEmailError('')
    if (noticeTitle) clearNotice()
  }

  function handlePasswordChange(event) {
    setPassword(event.target.value)
    if (passwordError) setPasswordError('')
    if (confirmPasswordError) setConfirmPasswordError('')
    if (noticeTitle) clearNotice()
  }

  function handleConfirmPasswordChange(event) {
    setConfirmPassword(event.target.value)
    if (confirmPasswordError) setConfirmPasswordError('')
    if (noticeTitle) clearNotice()
  }

  function handleTogglePassword() {
    setShowPassword(!showPassword)
  }

  function handleToggleConfirmPassword() {
    setShowConfirmPassword(!showConfirmPassword)
  }

  async function handleSubmit(event) {
    // Stop the browser from reloading the page
    event.preventDefault()

    if (isLoading) return

    let nextFullNameError = ''
    let nextEmailError = ''
    let nextPasswordError = ''
    let nextConfirmPasswordError = ''

    // Validate full name
    const cleanName = fullName.trim()
    if (!cleanName) {
      nextFullNameError = 'Please enter your full name.'
    } else if (cleanName.length < 2) {
      nextFullNameError = 'Full name must be at least 2 characters.'
    }

    // Validate email
    const cleanEmail = email.trim()
    if (!cleanEmail) {
      nextEmailError = 'Please enter your email address.'
    } else if (!EMAIL_PATTERN.test(cleanEmail)) {
      nextEmailError = 'Please enter a valid email address.'
    }

    // Validate password
    if (!password || !password.trim()) {
      nextPasswordError = 'Please create a password.'
    } else if (password.length < 6) {
      nextPasswordError = 'Password must be at least 6 characters.'
    }

    // Validate confirm password
    if (!confirmPassword || !confirmPassword.trim()) {
      nextConfirmPasswordError = 'Please confirm your password.'
    } else if (password !== confirmPassword) {
      nextConfirmPasswordError = 'Passwords do not match.'
    }

    setFullNameError(nextFullNameError)
    setEmailError(nextEmailError)
    setPasswordError(nextPasswordError)
    setConfirmPasswordError(nextConfirmPasswordError)

    // Stop if validation fails and focus the first invalid input
    if (
      nextFullNameError ||
      nextEmailError ||
      nextPasswordError ||
      nextConfirmPasswordError
    ) {
      clearNotice()
      if (nextFullNameError) {
        document.getElementById('register-name')?.focus()
      } else if (nextEmailError) {
        document.getElementById('register-email')?.focus()
      } else if (nextPasswordError) {
        document.getElementById('register-password')?.focus()
      } else {
        document.getElementById('register-confirm-password')?.focus()
      }
      return
    }

    // Submit registration data to the CivicTrace backend API
    setIsLoading(true)
    clearNotice()

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail.toLowerCase(),
          password,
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
          setFullNameError(data.errors.name || '')
          setEmailError(data.errors.email || '')
          setPasswordError(data.errors.password || '')
        }

        const isBackendUnavailable =
          response.status === 502 ||
          response.status === 503 ||
          response.status === 504

        setNoticeType('error')
        setNoticeTitle(isBackendUnavailable ? 'Server unavailable' : 'Registration failed')
        setNoticeMessage(
          data?.message ||
            (isBackendUnavailable
              ? 'Could not reach the CivicTrace backend server (make sure `npm run dev` is running inside `server/`).'
              : `Unable to create your account (HTTP ${response.status}). Please try again.`),
        )
        return
      }

      setNoticeType('success')
      setNoticeTitle('Account created')
      setNoticeMessage(
        data?.user?.name
          ? `Welcome, ${data.user.name}! Your citizen account has been created. You can now sign in.`
          : data?.message || 'Account created successfully. You can now sign in.',
      )

      // Clear form fields after confirmed registration
      setFullName('')
      setEmail('')
      setPassword('')
      setConfirmPassword('')
      setShowPassword(false)
      setShowConfirmPassword(false)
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
    <main className="login-page">
      <div className="login-wrapper">
        {/* Subtle link back to the CivicTrace landing page */}
        <Link to="/" className="login-back-link">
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

        {/* Centered Registration Card */}
        <section className="login-card" aria-labelledby="register-heading">
          {/* CivicTrace Logo & Wordmark */}
          <div className="login-brand">
            <div className="login-logo" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11Z" />
                <circle cx="12" cy="10" r="2.2" />
              </svg>
            </div>
            <span className="login-brand-name">
              Civic<span className="login-brand-accent">Trace</span>
            </span>
          </div>

          {/* Heading & Description */}
          <div className="login-header">
            <h1 id="register-heading" className="login-title">
              Create Your Account
            </h1>
            <p className="login-subtitle">
              Join CivicTrace to report local issues and stay updated on fixes.
            </p>
          </div>

          {/* Registration Form (noValidate shows our custom errors instead of browser popups) */}
          <form className="login-form" onSubmit={handleSubmit} noValidate>
            {/* Notice Banner (backend success / error feedback) */}
            {noticeTitle && (
              <div
                className={`login-notice ${noticeType === 'error' ? 'is-error' : ''}`}
                role={noticeType === 'error' ? 'alert' : 'status'}
                aria-live="polite"
              >
                <div>
                  <p className="login-notice-title">{noticeTitle}</p>
                  <p className="login-notice-message">{noticeMessage}</p>
                </div>
                <button
                  type="button"
                  className="login-notice-close"
                  onClick={clearNotice}
                  aria-label="Dismiss message"
                >
                  &times;
                </button>
              </div>
            )}

            {/* Full Name Input */}
            <div className="form-group">
              <label htmlFor="register-name" className="form-label">
                Full name
              </label>
              <div className="input-container">
                <span
                  className={`input-icon ${fullNameError ? 'is-error' : ''}`}
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
                  </svg>
                </span>
                <input
                  id="register-name"
                  name="fullName"
                  type="text"
                  className={`form-input ${fullNameError ? 'is-error' : ''}`}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                  disabled={isLoading}
                  value={fullName}
                  onChange={handleFullNameChange}
                  aria-invalid={Boolean(fullNameError)}
                  aria-describedby={fullNameError ? 'register-name-error' : undefined}
                />
              </div>
              {fullNameError && (
                <p id="register-name-error" className="field-error" role="alert">
                  {fullNameError}
                </p>
              )}
            </div>

            {/* Email Input */}
            <div className="form-group">
              <label htmlFor="register-email" className="form-label">
                Email address
              </label>
              <div className="input-container">
                <span
                  className={`input-icon ${emailError ? 'is-error' : ''}`}
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2.5" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                </span>
                <input
                  id="register-email"
                  name="email"
                  type="email"
                  className={`form-input ${emailError ? 'is-error' : ''}`}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  disabled={isLoading}
                  value={email}
                  onChange={handleEmailChange}
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={emailError ? 'register-email-error' : undefined}
                />
              </div>
              {emailError && (
                <p id="register-email-error" className="field-error" role="alert">
                  {emailError}
                </p>
              )}
            </div>

            {/* Password Input */}
            <div className="form-group">
              <label htmlFor="register-password" className="form-label">
                Password
              </label>
              <div className="input-container">
                <span
                  className={`input-icon ${passwordError ? 'is-error' : ''}`}
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="5" y="11" width="14" height="10" rx="2.5" />
                    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </svg>
                </span>
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input has-toggle ${passwordError ? 'is-error' : ''}`}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  required
                  disabled={isLoading}
                  value={password}
                  onChange={handlePasswordChange}
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={passwordError ? 'register-password-error' : undefined}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={handleTogglePassword}
                  disabled={isLoading}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  aria-controls="register-password"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {showPassword ? (
                      <>
                        <path d="M10.7 5.1A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.1 4.1" />
                        <path d="M6.6 6.6C4 8.3 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
                        <path d="M14.1 14.1a3 3 0 0 1-4.2-4.2" />
                        <line x1="3" y1="3" x2="21" y2="21" />
                      </>
                    ) : (
                      <>
                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                        <circle cx="12" cy="12" r="3" />
                      </>
                    )}
                  </svg>
                </button>
              </div>
              {passwordError && (
                <p id="register-password-error" className="field-error" role="alert">
                  {passwordError}
                </p>
              )}
            </div>

            {/* Confirm Password Input */}
            <div className="form-group">
              <label htmlFor="register-confirm-password" className="form-label">
                Confirm password
              </label>
              <div className="input-container">
                <span
                  className={`input-icon ${confirmPasswordError ? 'is-error' : ''}`}
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="5" y="11" width="14" height="10" rx="2.5" />
                    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </svg>
                </span>
                <input
                  id="register-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  className={`form-input has-toggle ${confirmPasswordError ? 'is-error' : ''}`}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  required
                  disabled={isLoading}
                  value={confirmPassword}
                  onChange={handleConfirmPasswordChange}
                  aria-invalid={Boolean(confirmPasswordError)}
                  aria-describedby={
                    confirmPasswordError ? 'register-confirm-password-error' : undefined
                  }
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={handleToggleConfirmPassword}
                  disabled={isLoading}
                  aria-label={
                    showConfirmPassword
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                  aria-pressed={showConfirmPassword}
                  aria-controls="register-confirm-password"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {showConfirmPassword ? (
                      <>
                        <path d="M10.7 5.1A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.1 4.1" />
                        <path d="M6.6 6.6C4 8.3 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
                        <path d="M14.1 14.1a3 3 0 0 1-4.2-4.2" />
                        <line x1="3" y1="3" x2="21" y2="21" />
                      </>
                    ) : (
                      <>
                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                        <circle cx="12" cy="12" r="3" />
                      </>
                    )}
                  </svg>
                </button>
              </div>
              {confirmPasswordError && (
                <p
                  id="register-confirm-password-error"
                  className="field-error"
                  role="alert"
                >
                  {confirmPasswordError}
                </p>
              )}
            </div>

            {/* Create Account Button */}
            <button
              type="submit"
              className="login-submit-btn"
              disabled={isLoading}
              aria-busy={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="btn-spinner" aria-hidden="true" />
                  <span>Creating account&hellip;</span>
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          {/* Sign In Link */}
          <div className="login-footer">
            <p>
              Already have an account?{' '}
              <Link to="/login" className="text-link">
                Sign In
              </Link>
            </p>
          </div>
        </section>

        {/* Registration scope note */}
        <p className="login-disclaimer">
          Citizen accounts are registered securely via the CivicTrace API.
        </p>
      </div>
    </main>
  )
}
