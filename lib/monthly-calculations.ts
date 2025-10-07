import { Expense } from "@/app/expenses/page"
import { startOfMonth, endOfMonth, isWithinInterval, format, addMonths } from "date-fns"

export interface MonthlyData {
  month: string
  year: number
  displayName: string
  salary: number
  totalExpenses: number
  netAmount: number
}

export const calculateMonthlyExpenses = (expenses: Expense[], targetMonth: Date): number => {
  let totalExpenses = 0

  expenses.forEach(expense => {
    const monthStart = startOfMonth(targetMonth)
    const monthEnd = endOfMonth(targetMonth)

    if (expense.recurringPeriod && expense.recurringDay) {
      // Handle recurring expenses
      if (expense.recurringPeriod === "monthly" || expense.recurringPeriod === "yearly") {
        let shouldInclude = true

        // Check if expense has started
        if (expense.startDate) {
          const startDate = new Date(expense.startDate)
          if (targetMonth < startOfMonth(startDate)) {
            shouldInclude = false
          }
        }

        // Check if expense has ended
        if (expense.endDate) {
          const endDate = new Date(expense.endDate)
          if (targetMonth > endOfMonth(endDate)) {
            shouldInclude = false
          }
        }

        if (shouldInclude) {
          if (expense.recurringPeriod === "monthly") {
            totalExpenses += expense.price
          } else if (expense.recurringPeriod === "yearly") {
            // For yearly expenses, only include if it's the right month
            if (expense.startDate) {
              const startDate = new Date(expense.startDate)
              if (startDate.getMonth() === targetMonth.getMonth()) {
                totalExpenses += expense.price
              }
            } else {
              // If no start date, assume January
              if (targetMonth.getMonth() === 0) {
                totalExpenses += expense.price
              }
            }
          }
        }
      }
    } else {
      // Handle one-time expenses with date ranges
      if (expense.startDate && expense.endDate) {
        const startDate = new Date(expense.startDate)
        const endDate = new Date(expense.endDate)
        
        // Check if target month overlaps with expense period
        if (
          isWithinInterval(monthStart, { start: startDate, end: endDate }) ||
          isWithinInterval(monthEnd, { start: startDate, end: endDate }) ||
          isWithinInterval(startDate, { start: monthStart, end: monthEnd }) ||
          isWithinInterval(endDate, { start: monthStart, end: monthEnd })
        ) {
          totalExpenses += expense.price
        }
      } else if (expense.startDate) {
        // Single date expense
        const expenseDate = new Date(expense.startDate)
        if (
          expenseDate.getMonth() === targetMonth.getMonth() &&
          expenseDate.getFullYear() === targetMonth.getFullYear()
        ) {
          totalExpenses += expense.price
        }
      }
    }
  })

  return totalExpenses
}

export const generateMonthlyData = (
  expenses: Expense[], 
  monthlySalary: number, 
  monthsToShow: number = 6
): MonthlyData[] => {
  const currentDate = new Date()
  const monthlyData: MonthlyData[] = []

  for (let i = 0; i < monthsToShow; i++) {
    const targetMonth = addMonths(currentDate, i)
    const totalExpenses = calculateMonthlyExpenses(expenses, targetMonth)
    
    monthlyData.push({
      month: format(targetMonth, "yyyy-MM"),
      year: targetMonth.getFullYear(),
      displayName: format(targetMonth, "MMM yyyy"),
      salary: monthlySalary,
      totalExpenses,
      netAmount: monthlySalary - totalExpenses
    })
  }

  return monthlyData
}