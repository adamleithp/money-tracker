import { Expense } from "@/app/expenses/page"
import { SalaryData } from "@/lib/salary-utils"

export interface AppData {
  version: string
  exportedAt: string
  salary: SalaryData | null
  expenses: Expense[]
}

export const exportData = (): AppData => {
  const salaryData = localStorage.getItem("salary")
  const expensesData = localStorage.getItem("expenses")
  
  return {
    version: "1.0.0",
    exportedAt: new Date().toISOString(),
    salary: salaryData ? JSON.parse(salaryData) : null,
    expenses: expensesData ? JSON.parse(expensesData) : []
  }
}

export const downloadData = () => {
  const data = exportData()
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  
  const link = document.createElement('a')
  link.href = url
  const now = new Date()
  const dateStr = now.toLocaleDateString('en-CA')
  const timeStr = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })
  link.download = `money-tracker-${dateStr}-${timeStr}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export const validateImportData = (data: any): data is AppData => {
  if (!data || typeof data !== 'object') return false
  
  if (!data.version || typeof data.version !== 'string') return false
  if (!data.exportedAt || typeof data.exportedAt !== 'string') return false
  
  if (data.salary !== null && (typeof data.salary !== 'object' || typeof data.salary.monthlySalary !== 'number')) {
    return false
  }
  
  if (!Array.isArray(data.expenses)) return false
  
  for (const expense of data.expenses) {
    if (!expense.id || !expense.name || typeof expense.price !== 'number') {
      return false
    }
  }
  
  return true
}

export const importData = (data: AppData): void => {
  if (data.salary) {
    localStorage.setItem("salary", JSON.stringify(data.salary))
  }
  
  localStorage.setItem("expenses", JSON.stringify(data.expenses))
  
  // Trigger storage event to update other components
  window.dispatchEvent(new Event('storage'))
}

export const hasDataChanged = (): boolean => {
  const lastExport = localStorage.getItem("lastDataExport")
  if (!lastExport) return true
  
  const currentData = exportData()
  const currentDataString = JSON.stringify(currentData)
  
  return lastExport !== currentDataString
}

export const markDataAsExported = (): void => {
  const currentData = exportData()
  localStorage.setItem("lastDataExport", JSON.stringify(currentData))
}

export const markDataAsChanged = (): void => {
  localStorage.removeItem("lastDataExport")
}