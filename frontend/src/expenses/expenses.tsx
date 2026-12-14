import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import './expenses.css'

export interface Expense {
  id: string
  name: string
  amount: number
  date: string
  category: string
}

interface ExpenseProps {
  expenses: Expense[]
  onAdd: (expense: Expense) => Promise<boolean>
  onDelete: (id: string) => Promise<boolean>
  onEdit: (expense: Expense) => Promise<boolean>
}

function Expenses({
  expenses,
  onAdd,
  onDelete,
  onEdit
}: ExpenseProps) {

  const location = useLocation()

  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState('')
  const [category, setCategory] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const categories = [
    'Food',
    'Rent',
    'Travel',
    'Shopping',
    'Bills',
    'Health',
    'Entertainment',
    'Other'
  ]

  const total = expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  )

  const resetForm = () => {
    setName('')
    setAmount('')
    setDate('')
    setCategory('')
    setEditingId(null)
  }

  const startEditing = (expense: Expense) => {

    setEditingId(expense.id)
    setName(expense.name)
    setAmount(String(expense.amount))
    setDate(expense.date)
    setCategory(expense.category)
    setMessage('')

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })

  }

  const handleDelete = async (id: string) => {

    if (loading) return

    if (!window.confirm('Delete this expense?')) return

    setLoading(true)
    setMessage('')

    try {

      const success = await onDelete(id)

      if (success) {

        if (editingId === id) resetForm()

        setMessage('Expense deleted successfully.')

      }

    } finally {

      setLoading(false)

    }

  }

  return (

    <div className="expense-page">

      <Link to="/dashboard" state={location.state}>
        ← Back to Dashboard
      </Link>

      <h1>Expense Management</h1>

      <p>Track and manage your daily expenses.</p>

      <div className="expense-form-card">

        <h2>
          {editingId ? 'Edit Expense' : 'Add New Expense'}
        </h2>

        <form onSubmit={async (e) => {

          e.preventDefault()

          if (loading) return

          setMessage('')

          if (
            !name.trim() ||
            !Number.isFinite(Number(amount)) ||
            Number(amount) <= 0 ||
            !date ||
            !category
          ) {
            setMessage('Please enter valid expense details.')
            return
          }

          const expense: Expense = {
            id: editingId || '',
            name: name.trim(),
            amount: Number(amount),
            date,
            category
          }

          setLoading(true)

          try {

            const success = editingId
              ? await onEdit(expense)
              : await onAdd(expense)

            if (success) {

              setMessage(
                editingId
                  ? 'Expense updated successfully.'
                  : 'Expense added successfully.'
              )

              resetForm()

            }

          } finally {

            setLoading(false)

          }

        }}>

          <label htmlFor="expenseName">
            Expense Name
          </label>

          <input
            id="expenseName"
            type="text"
            placeholder="Enter expense name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            required
          />

          <label htmlFor="amount">
            Amount (₹)
          </label>

          <input
            id="amount"
            type="number"
            placeholder="Enter amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="0.01"
            step="0.01"
            required
          />

          <label htmlFor="date">
            Date
          </label>

          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />

          <label htmlFor="category">
            Category
          </label>

          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          >

            <option value="">
              Select category
            </option>

            {categories.map((item) => (

              <option key={item} value={item}>
                {item}
              </option>

            ))}

          </select>

          {message && (
            <p role="status">{message}</p>
          )}

          <button type="submit" disabled={loading}>

            {loading
              ? 'Please wait...'
              : editingId
                ? 'Update Expense'
                : 'Add Expense'}

          </button>

          {editingId && (

            <button
              type="button"
              className="cancel-edit"
              disabled={loading}
              onClick={() => {
                resetForm()
                setMessage('')
              }}
            >
              Cancel Edit
            </button>

          )}

        </form>

      </div>

      <div className="expense-history">

        <h2>Expense Records</h2>

        <div className="expense-total">

          Total Expenses: ₹
          {total.toLocaleString('en-IN', {
            maximumFractionDigits: 2
          })}

        </div>

        {expenses.length === 0 ? (

          <p>No expenses added yet.</p>

        ) : (

          <div className="expense-table-wrapper">

            <table>

              <thead>
                <tr>
                  <th>Name</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {expenses.map((expense) => (

                  <tr key={expense.id}>

                    <td>{expense.name}</td>

                    <td>
                      ₹{expense.amount.toLocaleString('en-IN')}
                    </td>

                    <td>{expense.date}</td>

                    <td>{expense.category}</td>

                    <td>

                      <button
                        className="edit-btn"
                        disabled={loading}
                        onClick={() => startEditing(expense)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        disabled={loading}
                        onClick={() => handleDelete(expense.id)}
                      >
                        Delete
                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>

  )

}

export default Expenses