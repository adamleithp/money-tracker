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

export const getActiveExpensesForMonth = (expenses: Expense[], targetMonth: Date): Expense[] => {
  const activeExpenses: Expense[] = []
  const monthStart = startOfMonth(targetMonth)
  const monthEnd = endOfMonth(targetMonth)

  expenses.forEach(expense => {
    let shouldInclude = false

    if (expense.recurringPeriod && expense.recurringDay) {
      // Handle recurring expenses
      if (expense.recurringPeriod === "monthly" || expense.recurringPeriod === "yearly") {
        shouldInclude = true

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

        if (shouldInclude && expense.recurringPeriod === "yearly") {
          // For yearly expenses, only include if it's the right month
          if (expense.startDate) {
            const startDate = new Date(expense.startDate)
            shouldInclude = startDate.getMonth() === targetMonth.getMonth()
          } else {
            // If no start date, assume January
            shouldInclude = targetMonth.getMonth() === 0
          }
        }
      }
    } else {
      // Handle one-time expenses with date ranges
      if (expense.startDate && expense.endDate) {
        const startDate = new Date(expense.startDate)
        const endDate = new Date(expense.endDate)
        
        // Check if target month overlaps with expense period
        shouldInclude = (
          isWithinInterval(monthStart, { start: startDate, end: endDate }) ||
          isWithinInterval(monthEnd, { start: startDate, end: endDate }) ||
          isWithinInterval(startDate, { start: monthStart, end: monthEnd }) ||
          isWithinInterval(endDate, { start: monthStart, end: monthEnd })
        )
      } else if (expense.startDate) {
        // Single date expense
        const expenseDate = new Date(expense.startDate)
        shouldInclude = (
          expenseDate.getMonth() === targetMonth.getMonth() &&
          expenseDate.getFullYear() === targetMonth.getFullYear()
        )
      }
    }

    if (shouldInclude) {
      activeExpenses.push(expense)
    }
  })

  return activeExpenses
}

export const calculateMonthlyExpenses = (expenses: Expense[], targetMonth: Date): number => {
  const activeExpenses = getActiveExpensesForMonth(expenses, targetMonth)
  return activeExpenses.reduce((total, expense) => total + expense.price, 0)
}

export interface ExpenseChange {
  type: 'added' | 'removed' | 'changed'
  expense: Expense
  previousPrice?: number
}

export const compareMonthlyExpenses = (
  allExpenses: Expense[], 
  currentMonth: Date, 
  previousMonth: Date
): ExpenseChange[] => {
  const currentExpenses = getActiveExpensesForMonth(allExpenses, currentMonth)
  const previousExpenses = getActiveExpensesForMonth(allExpenses, previousMonth)
  
  const changes: ExpenseChange[] = []
  
  // Find added expenses
  currentExpenses.forEach(current => {
    const wasInPrevious = previousExpenses.find(prev => prev.id === current.id)
    if (!wasInPrevious) {
      changes.push({
        type: 'added',
        expense: current
      })
    } else if (wasInPrevious.price !== current.price) {
      changes.push({
        type: 'changed',
        expense: current,
        previousPrice: wasInPrevious.price
      })
    }
  })
  
  // Find removed expenses
  previousExpenses.forEach(previous => {
    const stillExists = currentExpenses.find(current => current.id === previous.id)
    if (!stillExists) {
      changes.push({
        type: 'removed',
        expense: previous
      })
    }
  })
  
  return changes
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