"use client"

import { useState, useEffect } from "react"
import { MonthlyOverview } from "@/components/monthly-overview"
import { SalaryInput } from "@/components/salary-input"
import { getSalary } from "@/lib/salary-utils"
import { generateMonthlyData } from "@/lib/monthly-calculations"
import { Expense } from "@/app/expenses/page"
import { useDataContext } from "@/lib/data-context"

export default function Home() {
  const [monthlySalary, setMonthlySalary] = useState<number>(0)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [monthsToShow, setMonthsToShow] = useState(6)
  const { refreshChangeStatus } = useDataContext()

  useEffect(() => {
    // Load salary
    const salaryData = getSalary()
    if (salaryData) {
      setMonthlySalary(salaryData.monthlySalary)
    }

    // Load expenses
    const storedExpenses = localStorage.getItem("expenses")
    if (storedExpenses) {
      setExpenses(JSON.parse(storedExpenses))
    }
  }, [])

  const monthlyData = generateMonthlyData(expenses, monthlySalary, monthsToShow)

  const handleSalaryUpdate = (newSalary: number) => {
    setMonthlySalary(newSalary)
    refreshChangeStatus()
  }

  return (
    <div className="container mx-auto py-10 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Money Tracker</h1>
        <div className="flex items-center gap-4">
          <select 
            value={monthsToShow} 
            onChange={(e) => setMonthsToShow(Number(e.target.value))}
            className="px-3 py-1 border rounded"
          >
            <option value={3}>3 months</option>
            <option value={6}>6 months</option>
            <option value={12}>12 months</option>
            <option value={24}>2 years (24 months)</option>
            <option value={36}>3 years (36 months)</option>
            <option value={48}>4 years (48 months)</option>
          </select>
        </div>
      </div>

      <SalaryInput 
        currentSalary={monthlySalary} 
        onSalaryUpdate={handleSalaryUpdate} 
      />

      <MonthlyOverview monthlyData={monthlyData} expenses={expenses} />
    </div>
  )
}
