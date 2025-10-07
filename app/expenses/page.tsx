"use client"

import { useState, useEffect } from "react"
import { ExpenseList } from "@/components/expense-list"
import { ExpenseForm } from "@/components/expense-form"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus } from "lucide-react"
import { useDataContext } from "@/lib/data-context"

export interface Expense {
  id: string
  name: string
  price: number
  startDate?: string
  endDate?: string
  recurringPeriod?: "daily" | "weekly" | "monthly" | "yearly"
  recurringDay?: number
  notes?: string
  createdAt: string
}

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const { markAsChanged } = useDataContext()

  useEffect(() => {
    const stored = localStorage.getItem("expenses")
    if (stored) {
      setExpenses(JSON.parse(stored))
    }
  }, [])

  const saveExpenses = (newExpenses: Expense[]) => {
    setExpenses(newExpenses)
    localStorage.setItem("expenses", JSON.stringify(newExpenses))
    markAsChanged()
  }

  const handleAddExpense = (expense: Omit<Expense, "id" | "createdAt">) => {
    const newExpense: Expense = {
      ...expense,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    saveExpenses([...expenses, newExpense])
    setIsFormOpen(false)
  }

  const handleEditExpense = (expense: Omit<Expense, "id" | "createdAt">) => {
    if (!editingExpense) return
    
    const updatedExpense: Expense = {
      ...expense,
      id: editingExpense.id,
      createdAt: editingExpense.createdAt,
    }
    
    saveExpenses(expenses.map(e => e.id === editingExpense.id ? updatedExpense : e))
    setEditingExpense(null)
    setIsFormOpen(false)
  }

  const handleDeleteExpense = (id: string) => {
    saveExpenses(expenses.filter(e => e.id !== id))
  }

  const openEditForm = (expense: Expense) => {
    setEditingExpense(expense)
    setIsFormOpen(true)
  }

  const closeForm = () => {
    setEditingExpense(null)
    setIsFormOpen(false)
  }

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Expenses</h1>
        
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingExpense(null)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Expense
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>
                {editingExpense ? "Edit Expense" : "Add New Expense"}
              </DialogTitle>
            </DialogHeader>
            <ExpenseForm
              expense={editingExpense}
              onSubmit={editingExpense ? handleEditExpense : handleAddExpense}
              onCancel={closeForm}
            />
          </DialogContent>
        </Dialog>
      </div>

      <ExpenseList
        expenses={expenses}
        onEdit={openEditForm}
        onDelete={handleDeleteExpense}
      />
    </div>
  )
}