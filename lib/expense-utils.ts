import { format } from "date-fns"

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount)
}

export const formatDate = (dateString: string): string => {
  return format(new Date(dateString), 'MMM dd, yyyy')
}

export const formatRecurringPeriod = (period: string): string => {
  const periods = {
    daily: 'Daily',
    weekly: 'Weekly', 
    monthly: 'Monthly',
    yearly: 'Yearly'
  }
  return periods[period as keyof typeof periods] || period
}

export const formatDayOfMonth = (day: number): string => {
  return `Day ${day}`
}