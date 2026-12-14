import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { Expense } from '../expenses/expenses'
import './savings.css'

interface SavingsProps {
  expenses: Expense[]
  savedAmount: number
  currentMonth: string
  onSave: (amount: number) => Promise<boolean>
}

function Savings({
  expenses,
  savedAmount,
  currentMonth,
  onSave
}: SavingsProps) {

  const location = useLocation()
  const profile = location.state

  const income = Number(profile?.salary || 0)
  const target = Number(profile?.savings || 0)

  const [amount, setAmount] = useState(String(savedAmount))
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const totalExpenses = expenses
    .filter(expense => expense.date.startsWith(currentMonth))
    .reduce((sum, expense) => sum + Math.round(expense.amount * 100), 0) / 100

  const availableMoney =
    (Math.round(income * 100) -
      Math.round(totalExpenses * 100)) / 100

  const balance = availableMoney - savedAmount

  const progress = target > 0
    ? Math.min((savedAmount / target) * 100, 100)
    : 0

  const remainingTarget = Math.max(0, target - savedAmount)

  const formatMoney = (value: number) =>
    value.toLocaleString('en-IN', {
      maximumFractionDigits: 2
    })

  return (

    <div className="savings-page">

      <Link to="/dashboard" state={profile}>
        ← Back to Dashboard
      </Link>

      <h1>Savings Management</h1>

      <p>Track your savings and achieve your financial goals.</p>

      <div className="savings-grid">

        <div className="savings-card">
          <h3>Monthly Income</h3>
          <h2>₹{formatMoney(income)}</h2>
        </div>

        <div className="savings-card">
          <h3>Savings Target</h3>
          <h2>₹{formatMoney(target)}</h2>
        </div>

        <div className="savings-card">
          <h3>Actual Savings</h3>
          <h2>₹{formatMoney(savedAmount)}</h2>
        </div>

        <div className="savings-card">
          <h3>Available Balance</h3>
          <h2>₹{formatMoney(balance)}</h2>
        </div>

      </div>

      <div className="savings-progress-card">

        <h2>Savings Progress</h2>

        <div className="progress-bar">

          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />

        </div>

        <p>{progress.toFixed(1)}% completed</p>

        <p>
          Remaining Target: ₹{formatMoney(remainingTarget)}
        </p>

        {target > 0 && savedAmount >= target && (
          <p>Savings goal achieved!</p>
        )}

      </div>

      <div className="savings-form-card">

        <h2>Update Monthly Savings</h2>

        <form onSubmit={async (e) => {

          e.preventDefault()

          if (loading) return

          setMessage('')

          const savingsAmount = Number(amount)

          if (
            amount.trim() === '' ||
            !Number.isFinite(savingsAmount) ||
            savingsAmount < 0
          ) {

            setMessage('Enter a valid savings amount.')
            return

          }

          if (savingsAmount > Math.max(0, availableMoney)) {

            setMessage(
              'Savings cannot exceed your remaining income.'
            )
            return

          }

          setLoading(true)

          try {

            const success = await onSave(savingsAmount)

            if (success) {
              setMessage('Savings updated successfully.')
            }

          } catch {

            setMessage('Unable to update savings.')

          } finally {

            setLoading(false)

          }

        }}>

          <label htmlFor="savedAmount">
            Total Amount Saved This Month (₹)
          </label>

          <input
            id="savedAmount"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="0"
            step="0.01"
            required
          />

          <p>
            Maximum available for savings:
            ₹{formatMoney(Math.max(0, availableMoney))}
          </p>

          {message && (
            <p className="savings-message" role="status">
              {message}
            </p>
          )}

          <button type="submit" disabled={loading}>

            {loading ? 'Saving...' : 'Update Savings'}

          </button>

        </form>

      </div>

    </div>

  )

}

export default Savings