import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './login.css'

function Login() {

  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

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

          <h1>Take control of your finances.</h1>

          <p>
            Track your expenses, manage your income
            and build better saving habits.
          </p>

          <div className="brand-features">
            <p>✓ Manage monthly income</p>
            <p>✓ Track daily expenses</p>
            <p>✓ Achieve your savings goals</p>
            <p>✓ Keep your finances private</p>
          </div>

        </div>

        <small>
          Plan better. Spend smarter. Save more.
        </small>

      </div>

      <div className="login-section">

        <div className="login-form">

          <span className="welcome-tag">
            YOUR PERSONAL FINANCE SPACE
          </span>

          <h1>Welcome back</h1>

          <p className="subtitle">
            Sign in to manage your finances.
          </p>

          <form onSubmit={async (e) => {

            e.preventDefault()

            if (loading) return

            setMessage('')
            setLoading(true)

            try {

              const response = await fetch(
                `${API_URL}/api/login`,
                {
                  method: 'POST',

                  credentials: 'include',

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

              if (!response.ok) {
                setMessage(data.message || 'Login failed.')
                return
              }

              setPassword('')

              if (data.hasProfile) {
                navigate('/dashboard', { replace: true })
              } else {
                navigate('/profile', { replace: true })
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
              required
            />

            <label htmlFor="password">
              Password
            </label>

            <div className="password-field">

              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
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

            {message && (
              <p
                role="alert"
                style={{
                  background: '#fee2e2',
                  color: '#b91c1c',
                  padding: '12px',
                  borderRadius: '8px',
                  marginBottom: '16px',
                  fontSize: '14px'
                }}
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>

          </form>

          <p className="register-text">

            Don't have an account?{' '}

            <Link
              to="/register"
              className="register-link"
            >
              Create account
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

export default Login