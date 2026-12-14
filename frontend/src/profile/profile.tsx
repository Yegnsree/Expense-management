import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import './profile.css'

interface ProfileProps {
  onSaveBudget: (
    income: number,
    target: number,
    name: string,
    place: string
  ) => Promise<boolean>
}

function Profile({ onSaveBudget }: ProfileProps) {

  const navigate = useNavigate()
  const location = useLocation()

  const previousProfile = location.state

  const [name, setName] = useState(previousProfile?.name || '')
  const [place, setPlace] = useState(previousProfile?.place || '')
  const [salary, setSalary] = useState(previousProfile?.salary || '')
  const [savings, setSavings] = useState(previousProfile?.savings || '')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  return (

    <div className="profile-page">

      <div className="profile-card">

        <span className="profile-tag">
          PERSONAL PROFILE
        </span>

        <div className="profile-avatar">
          {name.trim().charAt(0).toUpperCase() || 'U'}
        </div>

        <h1>
          {previousProfile ? 'Edit your profile' : 'Set up your profile'}
        </h1>

        <p className="profile-subtitle">
          Personalize your financial management experience.
        </p>

        <form onSubmit={async (e) => {

          e.preventDefault()

          if (loading) return

          setMessage('')

          if (!name.trim() || !place.trim()) {

            setMessage('Please enter your name and place.')
            return

          }

          if (
            salary === '' ||
            savings === '' ||
            !Number.isFinite(Number(salary)) ||
            !Number.isFinite(Number(savings)) ||
            Number(salary) < 0 ||
            Number(savings) < 0
          ) {

            setMessage('Please enter valid amounts.')
            return

          }

          if (Number(savings) > Number(salary)) {

            setMessage('Savings target cannot exceed monthly income.')
            return

          }

          setLoading(true)

          try {

            const success = await onSaveBudget(
              Number(salary),
              Number(savings),
              name.trim(),
              place.trim()
            )

            if (success) {

              navigate('/dashboard', {
                replace: true,
                state: {
                  name: name.trim(),
                  place: place.trim(),
                  salary,
                  savings
                }
              })

            }

          } catch {

            setMessage('Unable to save profile. Please try again.')

          } finally {

            setLoading(false)

          }

        }}>

          <label htmlFor="name">
            Full Name
          </label>

          <input
            id="name"
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            required
          />

          <label htmlFor="place">
            Place
          </label>

          <input
            id="place"
            type="text"
            placeholder="Enter your city"
            value={place}
            onChange={(e) => setPlace(e.target.value)}
            maxLength={100}
            required
          />

          <label htmlFor="salary">
            Monthly Income (₹)
          </label>

          <input
            id="salary"
            type="number"
            placeholder="Enter monthly income"
            value={salary}
            onChange={(e) => setSalary(e.target.value)}
            min="0"
            step="1000"
            required
          />

          <label htmlFor="savings">
            Monthly Savings Target (₹)
          </label>

          <input
            id="savings"
            type="number"
            placeholder="Enter savings target"
            value={savings}
            onChange={(e) => setSavings(e.target.value)}
            min="0"
            step="100"
            required
          />

          {message && (

            <p className="profile-message" role="alert">
              {message}
            </p>

          )}

          <button
            type="submit"
            className="profile-button"
            disabled={loading}
          >

            {loading
              ? 'Saving Profile...'
              : 'Save & Continue'}

          </button>

        </form>

        <p className="profile-footer">
          Your financial information is personal to your account.
        </p>

      </div>

    </div>

  )

}

export default Profile