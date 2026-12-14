import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate
} from 'react-router-dom'

import Login from './login/login'
import Register from './register/register'
import Profile from './profile/profile'
import Dashboard from './dashboard/dashboard'
import Expenses from './expenses/expenses'
import Savings from './savings/savings'
import History from './history/history'
import Analytics from './analytics/analytics'
import Settings from './settings/settings'

import { api, ApiError } from './services/api'
import type { UserData } from './services/api'
import type { Expense } from './expenses/expenses'


function ProtectedApp() {

  const navigate = useNavigate()
  const location = useLocation()

  const [data, setData] = useState<UserData | null>(null)
  const [error, setError] = useState('')

  const today = new Date()

  const currentMonth =
    `${today.getFullYear()}-${String(
      today.getMonth() + 1
    ).padStart(2, '0')}`


  // Load user data from backend

  useEffect(() => {

    let active = true

    api.getData()
      .then((result) => {
        if (active) setData(result)
      })
      .catch((err) => {

        if (!active) return

        if (err instanceof ApiError && err.status === 401) {
          navigate('/', { replace: true })
        } else {
          setError(err.message || 'Unable to load data.')
        }

      })

    return () => {
      active = false
    }

  }, [navigate])


  // Refresh database information

  const refreshData = async () => {
    const result = await api.getData()
    setData(result)
  }


  // Handle API operations

  const runMutation = async (
    operation: () => Promise<unknown>
  ): Promise<boolean> => {

    try {

      await operation()
      await refreshData()

      return true

    } catch (err) {

      if (err instanceof ApiError && err.status === 401) {

        navigate('/', { replace: true })

      } else {

        alert(
          err instanceof Error
            ? err.message
            : 'Something went wrong.'
        )

      }

      return false

    }

  }


  // Save profile and monthly budget

  const updateBudget = async (
    income: number,
    target: number,
    name?: string,
    place?: string
  ) => {

    if (!name || !place) {
      alert('Please enter your name and place.')
      return false
    }

    return runMutation(() =>
      api.saveProfile(
        name,
        place,
        income,
        target,
        currentMonth
      )
    )

  }


  // Add expense

  const addExpense = async (expense: Expense) => {

    return runMutation(() =>
      api.addExpense(expense)
    )

  }


  // Delete expense

  const deleteExpense = async (id: string) => {

    return runMutation(() =>
      api.deleteExpense(id)
    )

  }


  // Edit expense

  const editExpense = async (expense: Expense) => {

    return runMutation(() =>
      api.editExpense(expense)
    )

  }


  // Update savings

  const updateSavings = async (amount: number) => {

    return runMutation(() =>
      api.updateSavings(currentMonth, amount)
    )

  }


  // Error screen

  if (error) {

    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>

        <h2>Unable to load your account</h2>

        <p>{error}</p>

        <button onClick={() => window.location.reload()}>
          Try Again
        </button>

      </div>
    )

  }


  // Loading screen

  if (!data) {

    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>

        <h2>Expense Management</h2>

        <p>Loading your account...</p>

      </div>
    )

  }


  // Redirect new users to profile setup

  if (!data.profile && location.pathname !== '/profile') {

    return <Navigate to="/profile" replace />

  }


  const budget = data.monthlyBudgets[currentMonth]

  const savedAmount =
    data.monthlySavings[currentMonth] ?? 0


  // Prepare profile information for existing pages

  const profile = data.profile
    ? {
        name: data.profile.name,
        place: data.profile.place,
        salary: String(budget?.income ?? 0),
        savings: String(budget?.target ?? 0)
      }
    : null


  const previousProfile = location.state


  // Synchronize profile data with existing page navigation

  if (
    profile &&
    (
      previousProfile?.name !== profile.name ||
      previousProfile?.place !== profile.place ||
      previousProfile?.salary !== profile.salary ||
      previousProfile?.savings !== profile.savings
    )
  ) {

    return (
      <Navigate
        to={location.pathname + location.search}
        state={profile}
        replace
      />
    )

  }

  if (!profile && previousProfile) {

    return (
      <Navigate
        to="/profile"
        state={null}
        replace
      />
    )

  }


  return (

    <Routes>

      <Route
        path="/profile"
        element={
          <Profile onSaveBudget={updateBudget} />
        }
      />

      <Route
        path="/dashboard"
        element={
          <Dashboard
            expenses={data.expenses}
            savedAmount={savedAmount}
          />
        }
      />

      <Route
        path="/expenses"
        element={
          <Expenses
            expenses={data.expenses}
            onAdd={addExpense}
            onDelete={deleteExpense}
            onEdit={editExpense}
          />
        }
      />

      <Route
        path="/savings"
        element={
          <Savings
            expenses={data.expenses}
            savedAmount={savedAmount}
            currentMonth={currentMonth}
            onSave={updateSavings}
          />
        }
      />

      <Route
        path="/history"
        element={
          <History
            expenses={data.expenses}
            monthlySavings={data.monthlySavings}
            monthlyBudgets={data.monthlyBudgets}
            currentMonth={currentMonth}
          />
        }
      />

      <Route
        path="/analytics"
        element={
          <Analytics
            expenses={data.expenses}
            currentMonth={currentMonth}
          />
        }
      />

      <Route
        path="/settings"
        element={<Settings />}
      />

      <Route
        path="*"
        element={<Navigate to="/dashboard" replace />}
      />

    </Routes>

  )

}


function App() {

  return (

    <BrowserRouter>

      <Routes>

        <Route path="/" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route path="/*" element={<ProtectedApp />} />

      </Routes>

    </BrowserRouter>

  )

}

export default App