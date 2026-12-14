import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import './settings.css'

function Settings() {

  const location = useLocation()
  const navigate = useNavigate()
  const profile = location.state

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogout = async () => {

    if (loading) return

    setLoading(true)

    try {

      await api.logout()
      navigate('/', { replace: true })

    } catch {

      alert('Unable to logout. Please try again.')

    } finally {

      setLoading(false)

    }

  }

  return (

    <div className="settings-page">

      <Link to="/dashboard" state={profile}>
        ← Back to Dashboard
      </Link>

      <h1>Settings</h1>

      <p>Manage your account and security preferences.</p>

      <div className="settings-card">

        <h2>Personal Information</h2>

        <p>Name: {profile?.name || 'User'}</p>

        <p>Place: {profile?.place || 'Not provided'}</p>

        <Link to="/profile" state={profile}>
          Edit Profile
        </Link>

      </div>

      <div className="settings-card">

        <h2>Change Password</h2>

        <form onSubmit={async (e) => {

          e.preventDefault()

          if (loading) return

          setMessage('')

          if (newPassword.length < 8) {

            setMessage('Password must contain at least 8 characters.')
            return

          }

          if (newPassword !== confirmPassword) {

            setMessage('Passwords do not match.')
            return

          }

          if (currentPassword === newPassword) {

            setMessage('Choose a different password.')
            return

          }

          setLoading(true)

          try {

            const response = await api.changePassword(
              currentPassword,
              newPassword
            )

            setMessage(response.message)

            setCurrentPassword('')
            setNewPassword('')
            setConfirmPassword('')

          } catch (error) {

            setMessage(
              error instanceof Error
                ? error.message
                : 'Unable to update password.'
            )

          } finally {

            setLoading(false)

          }

        }}>

          <label htmlFor="currentPassword">
            Current Password
          </label>

          <input
            id="currentPassword"
            type="password"
            placeholder="Enter current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          <label htmlFor="newPassword">
            New Password
          </label>

          <input
            id="newPassword"
            type="password"
            placeholder="Enter new password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={8}
            maxLength={128}
            autoComplete="new-password"
            required
          />

          <label htmlFor="confirmPassword">
            Confirm New Password
          </label>

          <input
            id="confirmPassword"
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            required
          />

          {message && (

            <p className="settings-message" role="status">
              {message}
            </p>

          )}

          <button type="submit" disabled={loading}>

            {loading ? 'Please wait...' : 'Update Password'}

          </button>

        </form>

      </div>

      <div className="settings-card">

        <h2>Privacy & Security</h2>

        <p>Your financial records are associated with your account.</p>

        <p>Passwords are stored using password hashing.</p>

      </div>

      <div className="settings-card">

        <h2>Account</h2>

        <p>Sign out of your Expense Management account.</p>

        <button
          type="button"
          className="logout-button"
          onClick={handleLogout}
          disabled={loading}
        >
          Logout
        </button>

      </div>

    </div>

  )

}

export default Settings