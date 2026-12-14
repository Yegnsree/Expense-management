import { api } from '../services/api'
import { useState } from 'react'
import {
  Link,
  useLocation,
  useNavigate
} from 'react-router-dom'

import {
  LayoutDashboard,
  Wallet,
  PiggyBank,
  History,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Eye,
  EyeOff,
  Plus,
  MapPin,
  Receipt
} from 'lucide-react'

import type { Expense } from '../expenses/expenses'
import './dashboard.css'

interface ProfileData {
  name: string
  place: string
  salary: string
  savings: string
}

interface DashboardProps {
  expenses: Expense[]
  savedAmount: number
}

function Dashboard({ expenses, savedAmount }: DashboardProps) {

  const navigate = useNavigate()
  const location = useLocation()
  const profile = location.state as ProfileData | null

  const [showIncome, setShowIncome] = useState(false)
  const [showBalance, setShowBalance] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const income = Number(profile?.salary || 0)
  const target = Number(profile?.savings || 0)

  const today = new Date()

  const currentMonth =
    `${today.getFullYear()}-${String(
      today.getMonth() + 1
    ).padStart(2, '0')}`

  const monthlyExpenses = expenses.filter(
    (expense) => expense.date.startsWith(currentMonth)
  )

  const totalExpenses = monthlyExpenses.reduce(
    (total, expense) => total + expense.amount, 0
  )

  const balance = income - totalExpenses - savedAmount

  const progress = target > 0
    ? Math.round((savedAmount / target) * 100)
    : 0

  const recentExpenses = [...monthlyExpenses]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)

  const formatMoney = (amount: number) => {
    return amount.toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR'
    })
  }

  const openPage = (path: string) => {
    navigate(path, { state: profile })
  }

  return (
    <div className="dash-layout">

      {menuOpen && (
        <div
          className="dash-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside className={`dash-sidebar ${menuOpen ? 'open' : ''}`}>

        <div className="dash-brand">
          <Wallet size={26} />
          <span>Expense Management</span>
        </div>

        <div className="dash-profile">

          <div className="dash-avatar">
            {profile?.name.charAt(0).toUpperCase() || 'U'}
          </div>

          <h3>{profile?.name || 'User'}</h3>

          <p>
            <MapPin size={14} />
            {profile?.place || 'Place not set'}
          </p>

          <Link
            to="/profile"
            state={profile}
            className="dash-edit"
          >
            Edit Profile
          </Link>

        </div>

        <nav className="dash-nav">

          <button
            className="active"
            onClick={() => setMenuOpen(false)}
          >
            <LayoutDashboard size={19} />
            Dashboard
          </button>

          <button onClick={() => openPage('/expenses')}>
            <Wallet size={19} />
            Expenses
          </button>

          <button onClick={() => openPage('/savings')}>
            <PiggyBank size={19} />
            Savings
          </button>

          <button onClick={() => openPage('/history')}>
            <History size={19} />
            History
          </button>

          <button onClick={() => openPage('/analytics')}>
            <BarChart3 size={19} />
            Analytics
          </button>

          <button onClick={() => openPage('/settings')}>
            <Settings size={19} />
            Settings
          </button>

        </nav>

        <Link
  to="/"
  replace
  className="dash-logout"
  onClick={async (e) => {
    e.preventDefault()

    try {
      await api.logout()
      navigate('/', { replace: true })
    } catch {
      alert('Unable to logout. Please try again.')
    }
  }}
>
  <LogOut size={19} />
  Logout
</Link>

      </aside>

      <main className="dash-main">

        <header className="dash-header">

          <div className="dash-heading">

            <button
              className="dash-menu"
              aria-label="Toggle navigation"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X /> : <Menu />}
            </button>

            <div>
              <h1>Dashboard</h1>
              <p>Your personal financial overview</p>
            </div>

          </div>

          <span className="dash-date">
            {today.toLocaleDateString('en-IN', {
              month: 'long',
              year: 'numeric'
            })}
          </span>

        </header>

        <section className="dash-welcome">

          <h2>Welcome, {profile?.name || 'User'}!</h2>

          <p>
            Manage your money and build better financial habits.
          </p>

        </section>

        <div className="dash-cards">

          <div className="dash-card income-card">

            <Wallet size={25} />

            <h3>Monthly Income</h3>

            <h2>
              {showIncome
                ? profile ? formatMoney(income) : 'Not set'
                : '₹ ••••••'}
            </h2>

            <button
              className="dash-view"
              onClick={() => setShowIncome(!showIncome)}
              aria-pressed={showIncome}
            >
              {showIncome
                ? <EyeOff size={17} />
                : <Eye size={17} />}

              {showIncome ? 'Hide Amount' : 'View Amount'}

            </button>

          </div>

          <div className="dash-card balance-card">

            <PiggyBank size={25} />

            <h3>Available Balance</h3>

            <h2>
              {showBalance
                ? profile ? formatMoney(balance) : 'Not set'
                : '₹ ••••••'}
            </h2>

            <button
              className="dash-view"
              onClick={() => setShowBalance(!showBalance)}
              aria-pressed={showBalance}
            >
              {showBalance
                ? <EyeOff size={17} />
                : <Eye size={17} />}

              {showBalance ? 'Hide Amount' : 'View Amount'}

            </button>

          </div>

        </div>

        <button
          className="dash-add"
          onClick={() => openPage('/expenses')}
        >
          <Plus size={21} />
          Add Expense
        </button>

        {profile && balance < 0 && (
          <div className="dash-warning">
            Warning: Your expenses and savings exceed your income.
          </div>
        )}

        <div className="dash-overview">

          <section className="dash-panel">

            <h3>Savings Progress</h3>

            <p>Track your monthly savings goal.</p>

            <div className="dash-progress">
              <div
                className="dash-progress-fill"
                style={{
                  width: `${Math.min(progress, 100)}%`
                }}
              />
            </div>

            <span>
              {target === 0
                ? 'No savings target set'
                : `${progress}% of goal achieved`}
            </span>

            <button
              className="dash-savings-btn"
              onClick={() => openPage('/savings')}
            >
              Manage Savings
            </button>

          </section>

          <section className="dash-panel">

            <h3>Spending Overview</h3>

            <p>This month's spending summary.</p>

            <div className="dash-empty">

              <BarChart3 size={35} />

              <h2>
                {showBalance
                  ? formatMoney(totalExpenses)
                  : '₹ ••••••'}
              </h2>

              <p>
                {monthlyExpenses.length} expenses recorded
              </p>

            </div>

            <button
              className="dash-savings-btn"
              onClick={() => openPage('/analytics')}
            >
              View Analytics
            </button>

          </section>

        </div>

        <section className="dash-panel dash-transactions">

          <div className="dash-transaction-header">

            <h3>Recent Transactions</h3>

            <button onClick={() => openPage('/expenses')}>
              View All
            </button>

          </div>

          {recentExpenses.length === 0 ? (

            <div className="dash-empty">

              <Receipt size={40} />

              <h4>No expenses recorded this month</h4>

              <p>Your recent expenses will appear here.</p>

            </div>

          ) : (

            <div className="dash-transaction-list">

              {recentExpenses.map((expense) => (

                <div
                  className="dash-transaction"
                  key={expense.id}
                >

                  <div className="dash-transaction-icon">
                    <Receipt size={20} />
                  </div>

                  <div className="dash-transaction-details">

                    <h4>{expense.name}</h4>

                    <p>
                      {expense.category} · {expense.date}
                    </p>

                  </div>

                  <strong className="dash-transaction-amount">
                    {showBalance
                      ? `- ${formatMoney(expense.amount)}`
                      : '₹ ••••'}
                  </strong>

                </div>

              ))}

            </div>

          )}

        </section>

      </main>

    </div>
  )
}

export default Dashboard