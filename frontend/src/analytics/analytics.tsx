import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  Wallet,
  TrendingUp,
  Receipt,
  PieChart,
  BarChart3
} from 'lucide-react'

import type { Expense } from '../expenses/expenses'
import './analytics.css'

interface AnalyticsProps {
  expenses: Expense[]
  currentMonth: string
}

function Analytics({ expenses, currentMonth }: AnalyticsProps) {

  const location = useLocation()

  const [selectedMonth, setSelectedMonth] =
    useState(currentMonth)

  const colors = [
    '#059669',
    '#2563eb',
    '#f59e0b',
    '#8b5cf6',
    '#ef4444',
    '#06b6d4',
    '#ec4899',
    '#64748b'
  ]

  const monthlyExpenses = expenses.filter(
    (expense) => expense.date.startsWith(selectedMonth)
  )

  const totalExpenses = monthlyExpenses.reduce(
    (total, expense) => total + expense.amount, 0
  )

  const averageExpense = monthlyExpenses.length > 0
    ? totalExpenses / monthlyExpenses.length
    : 0

  const categoryTotals: Record<string, number> = {}

  monthlyExpenses.forEach((expense) => {
    categoryTotals[expense.category] =
      (categoryTotals[expense.category] || 0) + expense.amount
  })

  const categoryData = Object.entries(categoryTotals)
    .map(([category, amount]) => ({
      category,
      amount
    }))
    .sort((a, b) => b.amount - a.amount)

  const highestCategory =
    categoryData[0]?.category || 'No expenses'

  const formatMoney = (amount: number) => {
    return amount.toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR'
    })
  }

  // Pie Chart Calculation

  let start = 0

  const pieSegments = categoryData.map((item, index) => {

    const percentage =
      (item.amount / totalExpenses) * 100

    const end = start + percentage

    const segment =
      `${colors[index % colors.length]} ${start}% ${end}%`

    start = end

    return segment
  })

  const pieBackground = categoryData.length > 0
    ? `conic-gradient(${pieSegments.join(', ')})`
    : '#e2e8f0'

  // Last Six Months Spending

  const [year, month] = selectedMonth.split('-').map(Number)

  const monthlyData = Array.from({ length: 6 }, (_, index) => {

    const date = new Date(year, month - 1 - (5 - index), 1)

    const monthKey =
      `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, '0')}`

    const amount = expenses
      .filter((expense) => expense.date.startsWith(monthKey))
      .reduce((total, expense) => total + expense.amount, 0)

    return {
      month: monthKey,
      label: date.toLocaleDateString('en-IN', {
        month: 'short',
        year: '2-digit'
      }),
      amount
    }
  })

  const maxAmount = Math.max(
    ...monthlyData.map((item) => item.amount), 1
  )

  return (
    <div className="analytics-page">

      <Link
        to="/dashboard"
        state={location.state}
        className="analytics-back"
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>

      <header className="analytics-header">

        <div>
          <h1>Financial Analytics</h1>
          <p>Understand your spending habits.</p>
        </div>

        <input
          type="month"
          aria-label="Select analytics month"
          value={selectedMonth}
          max={currentMonth}
          onChange={(e) => {
            if (e.target.value && e.target.value <= currentMonth) {
              setSelectedMonth(e.target.value)
            }
          }}
        />

      </header>

      <div className="analytics-cards">

        <div className="analytics-card">
          <Wallet size={28} />
          <h3>Total Expenses</h3>
          <h2>{formatMoney(totalExpenses)}</h2>
        </div>

        <div className="analytics-card">
          <TrendingUp size={28} />
          <h3>Highest Spending Category</h3>
          <h2>{highestCategory}</h2>
        </div>

        <div className="analytics-card">
          <Receipt size={28} />
          <h3>Average Expense</h3>
          <h2>{formatMoney(averageExpense)}</h2>
        </div>

      </div>

      <div className="analytics-charts">

        <section className="analytics-panel">

          <div className="analytics-panel-title">
            <PieChart size={23} />
            <h2>Spending by Category</h2>
          </div>

          <p>See where your money goes.</p>

          <div
            className="analytics-pie"
            style={{ background: pieBackground }}
            role="img"
            aria-label="Category-wise expense distribution"
          />

          {categoryData.length === 0 ? (

            <p className="analytics-empty">
              No expenses recorded for this month.
            </p>

          ) : (

            <div className="analytics-legend">

              {categoryData.map((item, index) => (

                <div
                  className="analytics-legend-item"
                  key={item.category}
                >

                  <span
                    className="analytics-color"
                    style={{
                      background: colors[index % colors.length]
                    }}
                  />

                  <span>{item.category}</span>

                  <strong>{formatMoney(item.amount)}</strong>

                  <small>
                    {((item.amount / totalExpenses) * 100)
                      .toFixed(1)}%
                  </small>

                </div>

              ))}

            </div>

          )}

        </section>

        <section className="analytics-panel">

          <div className="analytics-panel-title">
            <BarChart3 size={23} />
            <h2>Monthly Spending Trend</h2>
          </div>

          <p>Compare spending across six months.</p>

          <div className="analytics-bars">

            {monthlyData.map((item) => (

              <div
                className="analytics-bar-row"
                key={item.month}
              >

                <div className="analytics-bar-label">
                  <span>{item.label}</span>
                  <strong>{formatMoney(item.amount)}</strong>
                </div>

                <div className="analytics-bar-track">

                  <div
                    className="analytics-bar-fill"
                    style={{
                      width: `${(item.amount / maxAmount) * 100}%`
                    }}
                  />

                </div>

              </div>

            ))}

          </div>

        </section>

      </div>

      <section className="analytics-panel analytics-breakdown">

        <h2>Category Breakdown</h2>

        {categoryData.length === 0 ? (

          <p className="analytics-empty">
            Add expenses to view your spending analysis.
          </p>

        ) : (

          categoryData.map((item, index) => (

            <div
              className="analytics-breakdown-item"
              key={item.category}
            >

              <div className="analytics-bar-label">
                <strong>{item.category}</strong>
                <span>{formatMoney(item.amount)}</span>
              </div>

              <div className="analytics-bar-track">

                <div
                  className="analytics-bar-fill"
                  style={{
                    width: `${(item.amount / totalExpenses) * 100}%`,
                    background: colors[index % colors.length]
                  }}
                />

              </div>

            </div>

          ))

        )}

      </section>

    </div>
  )
}

export default Analytics