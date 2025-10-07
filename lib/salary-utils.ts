export interface SalaryData {
  monthlySalary: number
  updatedAt: string
}

export const getSalary = (): SalaryData | null => {
  if (typeof window === 'undefined') return null
  
  const stored = localStorage.getItem("salary")
  if (!stored) return null
  
  return JSON.parse(stored)
}

export const saveSalary = (monthlySalary: number): void => {
  if (typeof window === 'undefined') return
  
  const salaryData: SalaryData = {
    monthlySalary,
    updatedAt: new Date().toISOString()
  }
  
  localStorage.setItem("salary", JSON.stringify(salaryData))
  
  // Mark data as changed
  const { markDataAsChanged } = require("@/lib/data-manager")
  markDataAsChanged()
}