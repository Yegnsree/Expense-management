import { useState } from 'react'
import { Link } from 'react-router-dom'
import '../login/login.css'
import './register.css'

function Register() {

  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [registered, setRegistered] = useState(false)

  const API_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? `http://${window.location.hostname}:5000`
    : '')
).replace(/\/$/, '')

  return (
    <div className="login-page">

      <div className="brand-section">

        <span className="brand-name">
          Expense Management
        </span>

        <div className="brand-content">

          <h1>Start your financial journey.</h1>

          <p>
            Take control of your spending and build
            a better financial future.
          </p>

          <div className="brand-features">
            <p>✓ Organize your finances</p>
            <p>✓ Monitor your expenses</p>
            <p>✓ Build your savings</p>
            <p>✓ Manage your monthly budget</p>
          </div>

        </div>

        <small>
          Plan better. Spend smarter. Save more.
        </small>

      </div>

      <div className="login-section">

        <div className="login-form">

          <span className="welcome-tag">
            GET STARTED
          </span>

          <h1>Create an account</h1>

          <p className="subtitle">
            Your journey to better finances starts here.
          </p>

          <form onSubmit={async (e) => {

            e.preventDefault()

            setMessage('')

            if (password !== confirmPassword) {
              setMessage('Passwords do not match.')
              return
            }

            if (loading || registered) {
              return
            }

            setLoading(true)

            try {

              const response = await fetch(
                `${API_URL}/api/register`,
                {
                  method: 'POST',

                  headers: {
                    'Content-Type': 'application/json'
                  },

                  body: JSON.stringify({
                    email,
                    password
                  })
                }
              )

              const data = await response.json()

              setMessage(data.message)

              if (response.ok) {

                setRegistered(true)
                setEmail('')
                setPassword('')
                setConfirmPassword('')

              }

            } catch {

              setMessage(
                'Unable to connect to the server. Please try again.'
              )

            } finally {

              setLoading(false)

            }

          }}>

            <label htmlFor="email">
              Email address
            </label>

            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              maxLength={254}
              required
            />

            <label htmlFor="password">
              Password
            </label>

            <div className="password-field">

              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Minimum 8 characters"
                minLength={8}
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="show-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>

            </div>

            <label htmlFor="confirmPassword">
              Confirm password
            </label>

            <input
              id="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(e.target.value)
              }
              autoComplete="new-password"
              required
            />

            {message && (
              <p className="register-message" role="status">
                {message}
              </p>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading || registered}
            >
              {registered
                ? 'Account Created'
                : loading
                  ? 'Creating Account...'
                  : 'Create Account'}
            </button>

          </form>

          <p className="register-text">

            {registered
              ? 'Registration completed. '
              : 'Already have an account? '}

            <Link to="/" className="register-link">
              Sign In
            </Link>

          </p>

          <p className="footer-text">
            Expense Management © 2026
          </p>

        </div>

      </div>

    </div>
  )
}

export default Register