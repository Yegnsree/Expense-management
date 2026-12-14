import type { Expense } from '../expenses/expenses'
import type { MonthlyBudget } from '../history/history'

const API_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? `http://${window.location.hostname}:5000`
    : '')
).replace(/\/$/, '')

export interface UserData {
  profile: {
    name: string
    place: string
  } | null
  expenses: Expense[]
  monthlyBudgets: Record<string, MonthlyBudget>
  monthlySavings: Record<string, number>
}

interface MessageResponse {
  message: string
}

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function request<T>(
  endpoint: string,
  method = 'GET',
  body?: unknown
): Promise<T> {

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,

    credentials: 'include',

    headers: {
      'Content-Type': 'application/json'
    },

    body: body !== undefined
      ? JSON.stringify(body)
      : undefined
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(
      data?.message || 'Something went wrong.',
      response.status
    )
  }

  if (data === null) {
    throw new Error('Invalid server response.')
  }

  return data as T
}

export const api = {

  // Registration
  register: (email: string, password: string) =>
    request<MessageResponse>('/api/register', 'POST', {
      email,
      password
    }),

  // Login
  login: (email: string, password: string) =>
    request<{ message: string; hasProfile: boolean }>(
      '/api/login',
      'POST',
      { email, password }
    ),

  // Check Session
  session: () =>
    request<{ authenticated: boolean }>('/api/session'),

  // Get User Data
  getData: () =>
    request<UserData>('/api/data'),

  // Save Profile
  saveProfile: (
    name: string,
    place: string,
    salary: number,
    savings: number,
    month: string
  ) =>
    request<MessageResponse>('/api/profile', 'PUT', {
      name,
      place,
      salary,
      savings,
      month
    }),

  // Add Expense
  addExpense: (expense: Expense) =>
    request<{ message: string; expense: Expense }>(
      '/api/expenses',
      'POST',
      expense
    ),

  // Edit Expense
  editExpense: (expense: Expense) =>
    request<MessageResponse>(
      `/api/expenses/${expense.id}`,
      'PUT',
      expense
    ),

  // Delete Expense
  deleteExpense: (id: string) =>
    request<MessageResponse>(
      `/api/expenses/${id}`,
      'DELETE',
      {}
    ),

  // Update Savings
  updateSavings: (month: string, amount: number) =>
    request<MessageResponse>('/api/savings', 'PUT', {
      month,
      amount
    }),

  // Change Password
  changePassword: (
    currentPassword: string,
    newPassword: string
  ) =>
    request<MessageResponse>('/api/password', 'PUT', {
      currentPassword,
      newPassword
    }),

  // Logout
  logout: () =>
    request<MessageResponse>('/api/logout', 'POST', {})

}