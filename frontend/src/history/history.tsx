import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  Wallet,
  Receipt,
  PiggyBank,
  Download,
  CalendarDays
} from 'lucide-react'

import type { Expense } from '../expenses/expenses'
import './history.css'

export interface MonthlyBudget {
  income: number
  target: number
}

interface HistoryProps {
  expenses: Expense[]
  monthlySavings: Record<string, number>
  monthlyBudgets: Record<string, MonthlyBudget>
  currentMonth: string
}

function History({
  expenses,
  monthlySavings,
  monthlyBudgets,
  currentMonth
}: HistoryProps) {

  const location = useLocation()

  const [selectedMonth, setSelectedMonth] =
    useState(currentMonth)

  const budget = monthlyBudgets[selectedMonth]

  const income = budget?.income

  const savedAmount =
    monthlySavings[selectedMonth] ?? 0

  const filteredExpenses = expenses
    .filter((expense) =>
      expense.date.startsWith(selectedMonth)
    )
    .sort((a, b) => b.date.localeCompare(a.date))

  const totalExpenses = filteredExpenses.reduce(
    (total, expense) => total + expense.amount, 0
  )

  const balance = income === undefined
    ? undefined
    : income - totalExpenses - savedAmount

  const formatMoney = (amount: number) => {
    return amount.toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR'
    })
  }

  const downloadCSV = () => {

    const escapeCSV = (value: string) => {
      const safeValue = /^[=+\-@\t\r\n]/.test(value.trimStart())
        ? "'" + value
        : value

      return '"' + safeValue.replace(/"/g, '""') + '"'
    }

    const rows = [
      ['Expense Name', 'Category', 'Date', 'Amount'],
      ...filteredExpenses.map((expense) => [
        escapeCSV(expense.name),
        escapeCSV(expense.category),
        expense.date,
        String(expense.amount)
      ])
    ]

    const csv = rows.map((row) =>
      row.join(',')
    ).join('\n')

    const blob = new Blob(['\uFEFF', csv], {
      type: 'text/csv;charset=utf-8;'
    })

    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')

    link.href = url
    link.download = `expenses-${selectedMonth}.csv`
    link.click()

    URL.revokeObjectURL(url)
  }

  return (
    <div className="history-page">

      <Link
        to="/dashboard"
        state={location.state}
        className="history-back"
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>

      <header className="history-header">

        <div>
          <h1>Monthly History</h1>
          <p>Review your monthly financial activity.</p>
        </div>

        <div className="history-month">
          <CalendarDays size={20} />

          <input
            type="month"
            aria-label="Select month"
            value={selectedMonth}
            max={currentMonth}
            onChange={(e) => {
              if (e.target.value) {
                setSelectedMonth(e.target.value)
              }
            }}
          />
        </div>

      </header>

      <div className="history-cards">

        <div className="history-card">
          <Wallet size={25} />
          <h3>Monthly Income</h3>
          <h2>
            {income === undefined
              ? 'Not recorded'
              : formatMoney(income)}
          </h2>
        </div>

        <div className="history-card">
          <Receipt size={25} />
          <h3>Total Expenses</h3>
          <h2>{formatMoney(totalExpenses)}</h2>
        </div>

        <div className="history-card">
          <PiggyBank size={25} />
          <h3>Total Savings</h3>
          <h2>{formatMoney(savedAmount)}</h2>
        </div>

        <div className="history-card history-balance">
          <Wallet size={25} />
          <h3>Remaining Balance</h3>
          <h2>
            {balance === undefined
              ? 'Not available'
              : formatMoney(balance)}
          </h2>
        </div>

      </div>

      <section className="history-panel">

        <div className="history-panel-header">

          <div>
            <h2>Transaction History</h2>
            <p>
              {filteredExpenses.length} transactions recorded
            </p>
          </div>

          <button
            className="history-download"
            onClick={downloadCSV}
            disabled={filteredExpenses.length === 0}
          >
            <Download size={18} />
            Download CSV
          </button>

        </div>

        {filteredExpenses.length === 0 ? (

          <div className="history-empty">
            <Receipt size={45} />
            <h3>No transactions found</h3>
            <p>No expenses recorded for this month.</p>
          </div>

        ) : (

          <div className="history-table-wrapper">

            <table>

              <thead>
                <tr>
                  <th>Expense Name</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Amount</th>
                </tr>
              </thead>

              <tbody>

                {filteredExpenses.map((expense) => (

                  <tr key={expense.id}>
                    <td>{expense.name}</td>
                    <td>{expense.category}</td>
                    <td>{expense.date}</td>
                    <td>{formatMoney(expense.amount)}</td>
                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

        <div className="history-total">
          <h3>Total Monthly Expenses</h3>
          <h2>{formatMoney(totalExpenses)}</h2>
        </div>

      </section>

    </div>
  )
}

export default History