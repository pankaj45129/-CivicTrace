import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './LoginPage.css'

// Basic regex to check email format such as name@example.com
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function LoginPage({ onLoginSuccess }) {
  const navigate = useNavigate()

  // Input values stored in React state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // Validation error messages (empty string means no error)
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')

  // Submission state and backend feedback banner
  const [isLoading, setIsLoading] = useState(false)
  const [noticeType, setNoticeType] = useState('success')
  const [noticeTitle, setNoticeTitle] = useState('')
  const [noticeMessage, setNoticeMessage] = useState('')

  function clearNotice() {
    setNoticeTitle('')
    setNoticeMessage('')
  }

  function handleEmailChange(event) {
    setEmail(event.target.value)
    if (emailError) setEmailError('')
    if (noticeTitle) clearNotice()
  }

  function handlePasswordChange(event) {
    setPassword(event.target.value)
    if (passwordError) setPasswordError('')
    if (noticeTitle) clearNotice()
  }

  function handleRememberChange(event) {
    setRememberMe(event.target.checked)
  }

  function handleTogglePassword() {
    setShowPassword(!showPassword)
  }

  function handleForgotPassword(event) {
    event.preventDefault()
    setNoticeType('success')
    setNoticeTitle('Forgot password')
    setNoticeMessage(
      'Password reset is a placeholder for now. It will be connected in a future task.',
    )
  }

  async function handleSubmit(event) {
    // Stop the browser from reloading the page
    event.preventDefault()

    if (isLoading) return

    let nextEmailError = ''
    let nextPasswordError = ''

    // Validate email
    const cleanEmail = email.trim()
    if (!cleanEmail) {
      nextEmailError = 'Please enter your email address.'
    } else if (!EMAIL_PATTERN.test(cleanEmail)) {
      nextEmailError = 'Please enter a valid email address.'
    }

    // Validate password presence
    if (!password || !password.trim()) {
      nextPasswordError = 'Please enter your password.'
    }

    setEmailError(nextEmailError)
    setPasswordError(nextPasswordError)

    // Stop if validation fails and focus the first invalid input
    if (nextEmailError || nextPasswordError) {
      clearNotice()
      if (nextEmailError) {
        document.getElementById('login-email')?.focus()
      } else {
        document.getElementById('login-password')?.focus()
      }
      return
    }

    // Submit login credentials to the CivicTrace backend API
    setIsLoading(true)
    clearNotice()

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: cleanEmail.toLowerCase(),
          password,
          rememberMe,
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
          setEmailError(data.errors.email || '')
          setPasswordError(data.errors.password || '')
        }

        const isBackendUnavailable =
          response.status === 502 ||
          response.status === 503 ||
          response.status === 504

        setNoticeType('error')
        setNoticeTitle(isBackendUnavailable ? 'Server unavailable' : 'Login failed')
        setNoticeMessage(
          data?.message ||
            (isBackendUnavailable
              ? 'Could not reach the CivicTrace backend server (make sure `npm run dev` is running inside `server/`).'
              : `Unable to sign in (HTTP ${response.status}). Please try again.`),
        )
        return
      }

      if (onLoginSuccess && data?.user) {
        onLoginSuccess(data.user)
      }

      setNoticeType('success')
      setNoticeTitle('Login successful')
      setNoticeMessage(
        data?.user?.name
          ? `Welcome back, ${data.user.name}!`
          : data?.message || 'Signed in successfully.',
      )

      setPassword('')
      navigate('/', { replace: true })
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

        {/* Centered Login Card */}
        <section className="login-card" aria-labelledby="login-heading">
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
            <h1 id="login-heading" className="login-title">
              Welcome Back
            </h1>
            <p className="login-subtitle">
              Sign in to report local issues and follow updates in your community.
            </p>
          </div>

          {/* Login Form (noValidate shows our custom errors instead of browser popups) */}
          <form className="login-form" onSubmit={handleSubmit} noValidate>
            {/* Notice Banner (backend success / error / placeholder feedback) */}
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

            {/* Email Input */}
            <div className="form-group">
              <label htmlFor="login-email" className="form-label">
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
                  id="login-email"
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
                  aria-describedby={emailError ? 'login-email-error' : undefined}
                />
              </div>
              {emailError && (
                <p id="login-email-error" className="field-error" role="alert">
                  {emailError}
                </p>
              )}
            </div>

            {/* Password Input */}
            <div className="form-group">
              <label htmlFor="login-password" className="form-label">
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
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input has-toggle ${passwordError ? 'is-error' : ''}`}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  disabled={isLoading}
                  value={password}
                  onChange={handlePasswordChange}
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={passwordError ? 'login-password-error' : undefined}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={handleTogglePassword}
                  disabled={isLoading}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  aria-controls="login-password"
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
                <p id="login-password-error" className="field-error" role="alert">
                  {passwordError}
                </p>
              )}
            </div>

            {/* Remember me & Forgot password */}
            <div className="form-options">
              <label className="remember-option">
                <input
                  id="login-remember"
                  name="rememberMe"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={handleRememberChange}
                  disabled={isLoading}
                />
                <span>Remember me</span>
              </label>

              <a
                href="#forgot-password"
                className="text-link"
                onClick={handleForgotPassword}
              >
                Forgot password?
              </a>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              className="login-submit-btn"
              disabled={isLoading}
              aria-busy={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="btn-spinner" aria-hidden="true" />
                  <span>Signing in&hellip;</span>
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Create Account Link */}
          <div className="login-footer">
            <p>
              Don&rsquo;t have an account?{' '}
              <Link to="/register" className="text-link">
                Create Account
              </Link>
            </p>
          </div>
        </section>

        {/* Authentication note */}
        <p className="login-disclaimer">
          Protected with bcrypt hashing and HTTP-only session cookies.
        </p>
      </div>
    </main>
  )
}
