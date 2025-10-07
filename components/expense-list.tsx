import { Fragment, useState } from "react"
import { Expense } from "@/app/expenses/page"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { formatCurrency, formatDate, formatRecurringPeriod, formatDayOfMonth } from "@/lib/expense-utils"
import { Edit, Trash2, ChevronUp, ChevronDown, ArrowUpDown } from "lucide-react"
import { cn } from "@/lib/utils"

type SortField = 'name' | 'price' | 'recurringDay'
type SortDirection = 'asc' | 'desc'

interface ExpenseListProps {
  expenses: Expense[]
  onEdit: (expense: Expense) => void
  onDelete: (id: string) => void
}

export function ExpenseList({ expenses, onEdit, onDelete }: ExpenseListProps) {
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null)
  const [sortField, setSortField] = useState<SortField>('recurringDay')
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const currentDayOfMonth = new Date().getDate()
  
  const sortedExpenses = [...expenses].sort((a, b) => {
    let aValue: string | number
    let bValue: string | number

    switch (sortField) {
      case 'name':
        aValue = a.name.toLowerCase()
        bValue = b.name.toLowerCase()
        break
      case 'price':
        aValue = a.price
        bValue = b.price
        break
      case 'recurringDay':
        aValue = a.recurringDay || 0
        bValue = b.recurringDay || 0
        break
      default:
        return 0
    }

    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1
    return 0
  })

  // Find position to insert current day indicator when sorting by recurring day
  const shouldShowCurrentDayIndicator = sortField === 'recurringDay'
  let currentDayIndicatorIndex = -1
  let upcomingExpensesTotal = 0
  
  if (shouldShowCurrentDayIndicator) {
    // Find where current day should be inserted in the sorted list
    for (let i = 0; i < sortedExpenses.length; i++) {
      const expenseDay = sortedExpenses[i].recurringDay || 0
      if (sortDirection === 'asc' && expenseDay > currentDayOfMonth) {
        currentDayIndicatorIndex = i
        break
      } else if (sortDirection === 'desc' && expenseDay < currentDayOfMonth) {
        currentDayIndicatorIndex = i
        break
      }
    }
    // If no position found, put it at the end
    if (currentDayIndicatorIndex === -1) {
      currentDayIndicatorIndex = sortedExpenses.length
    }

    // Calculate total of upcoming recurring expenses
    upcomingExpensesTotal = sortedExpenses
      .filter((expense) => {
        const expenseDay = expense.recurringDay || 0
        if (sortDirection === 'asc') {
          return expenseDay > currentDayOfMonth && expense.recurringPeriod
        } else {
          return expenseDay < currentDayOfMonth && expense.recurringPeriod
        }
      })
      .reduce((total, expense) => total + expense.price, 0)
  }

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="size-3" />
    return sortDirection === 'asc' ? 
      <ChevronUp className="size-3" /> : 
      <ChevronDown className="size-3" />
  }

  const handleDeleteClick = (expense: Expense) => {
    setExpenseToDelete(expense)
    setDeleteConfirmOpen(true)
  }

  const handleConfirmDelete = () => {
    if (expenseToDelete) {
      onDelete(expenseToDelete.id)
      setExpenseToDelete(null)
      setDeleteConfirmOpen(false)
    }
  }

  if (expenses.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-16">
          <div className="text-center">
            <h3 className="text-lg font-medium text-muted-foreground">No expenses yet</h3>
            <p className="text-sm text-muted-foreground mt-2">Add your first expense to get started.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>
                <Button 
                  variant="ghost" 
                  onClick={() => handleSort('name')}
                  className={cn("h-auto p-0 font-medium flex items-center gap-1 -ml-4", sortField === 'name' && "bg-blue-50")}
                >
                  Name
                  {getSortIcon('name')}
                </Button>
              </TableHead>
              <TableHead>
                <Button 
                  variant="ghost" 
                  onClick={() => handleSort('price')}
                  className={cn("h-auto p-0 font-medium flex items-center gap-1 -ml-4", sortField === 'price' && "bg-blue-50")}
                >
                  Price
                  {getSortIcon('price')}
                </Button>
              </TableHead>
              <TableHead>Start Date</TableHead>
              <TableHead>End Date</TableHead>
              <TableHead>Recurring</TableHead>
              <TableHead>
                <Button 
                  variant="ghost" 
                  onClick={() => handleSort('recurringDay')}
                  className={cn("h-auto p-0 font-medium flex items-center gap-1 -ml-4", sortField === 'recurringDay' && "bg-blue-50")}
                >
                  Day of Month
                  {getSortIcon('recurringDay')}
                </Button>
              </TableHead>
              <TableHead>Notes</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedExpenses.map((expense, index) => (
              <Fragment key={expense.id || index}>
                {shouldShowCurrentDayIndicator && index === currentDayIndicatorIndex && (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={8} className="p-0">
                      <div className="flex items-center gap-2 py-2 px-4 bg-blue-50">
                        <div className="flex-1 h-px bg-blue-300"></div>
                        <div className="text-sm font-medium text-blue-600 bg-blue-100 px-3 py-1 rounded flex items-center gap-2">
                          <span>Today (Day {currentDayOfMonth})</span>
                          {upcomingExpensesTotal > 0 && (
                            <span className="text-xs bg-blue-200 px-2 py-0.5 rounded">
                              {formatCurrency(upcomingExpensesTotal)} remaining
                            </span>
                          )}
                        </div>
                        <div className="flex-1 h-px bg-blue-300"></div>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
                <TableRow key={`expense-${expense.id}`}>
                  <TableCell className="font-medium">{expense.name}</TableCell>
                  <TableCell>{formatCurrency(expense.price)}</TableCell>
                  <TableCell>
                    {expense.startDate ? formatDate(expense.startDate) : "—"}
                  </TableCell>
                  <TableCell>
                    {expense.endDate ? formatDate(expense.endDate) : "—"}
                  </TableCell>
                  <TableCell>
                    {expense.recurringPeriod ? formatRecurringPeriod(expense.recurringPeriod) : "—"}
                  </TableCell>
                  <TableCell>
                    {expense.recurringDay ? formatDayOfMonth(expense.recurringDay) : "—"}
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate">
                    {expense.notes || "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onEdit(expense)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteClick(expense)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              </Fragment>
            ))}
            {shouldShowCurrentDayIndicator && currentDayIndicatorIndex === sortedExpenses.length && (
              <TableRow key="current-day-indicator" className="hover:bg-transparent">
                <TableCell colSpan={8} className="p-0">
                  <div className="flex items-center gap-2 py-2 px-4 bg-blue-50">
                    <div className="flex-1 h-px bg-blue-300"></div>
                    <div className="text-sm font-medium text-blue-600 bg-blue-100 px-3 py-1 rounded flex items-center gap-2">
                      <span>Today (Day {currentDayOfMonth})</span>
                      {upcomingExpensesTotal > 0 && (
                        <span className="text-xs bg-blue-200 px-2 py-0.5 rounded">
                          {formatCurrency(upcomingExpensesTotal)} remaining
                        </span>
                      )}
                    </div>
                    <div className="flex-1 h-px bg-blue-300"></div>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>

      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Expense</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{expenseToDelete?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}