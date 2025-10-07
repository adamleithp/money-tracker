import { MonthlyData, compareMonthlyExpenses, ExpenseChange } from "@/lib/monthly-calculations"
import { formatCurrency } from "@/lib/expense-utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { TrendingUp, TrendingDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { Expense } from "@/app/expenses/page"
import { addMonths } from "date-fns"
import { Button } from "./ui/button"

interface MonthlyOverviewProps {
  monthlyData: MonthlyData[]
  expenses: Expense[]
}

export function MonthlyOverview({ monthlyData, expenses }: MonthlyOverviewProps) {
  if (monthlyData.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-16">
          <div className="text-center">
            <h3 className="text-lg font-medium text-muted-foreground">No data available</h3>
            <p className="text-sm text-muted-foreground mt-2">Set your salary to see monthly projections.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Monthly Overview</h2>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {monthlyData.map((month, index) => {
          const previousMonth = index > 0 ? monthlyData[index - 1] : null
          const netTrend = previousMonth ? 
            (month.netAmount > previousMonth.netAmount ? 'up' : 'down') : null
          const trendPercentage = previousMonth && Math.abs(previousMonth.netAmount) > 0 ? 
            Math.abs((month.netAmount - previousMonth.netAmount) / Math.abs(previousMonth.netAmount) * 100) : 0
          
          // Calculate expense changes
          const currentDate = new Date()
          const targetMonth = addMonths(currentDate, index)
          const previousTargetMonth = index > 0 ? addMonths(currentDate, index - 1) : null
          const expenseChanges = previousTargetMonth ? 
            compareMonthlyExpenses(expenses, targetMonth, previousTargetMonth) : []

          return (
            <Card key={month.month} className={cn(
              month.netAmount < 0 ? "border-red-200" : "",
              netTrend === 'up' && trendPercentage > 0 ? "bg-green-50 border-green-200" : "",
              netTrend === 'down' && trendPercentage > 0 ? "bg-red-50 border-red-200" : ""
            )}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{month.displayName}</CardTitle>
                  {netTrend && trendPercentage > 0 && (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" size="sm" className={cn(
                          "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded cursor-pointer hover:opacity-80",
                          netTrend === 'up' ? "text-green-600 bg-green-50" : "text-red-600 bg-red-50"
                        )}>
                          {netTrend === 'up' ? (
                            <TrendingUp className="h-3 w-3" />
                          ) : (
                            <TrendingDown className="h-3 w-3" />
                          )}
                          {trendPercentage.toFixed(0)}%
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-80" side="top">
                        <div className="space-y-2">
                          <h4 className="font-medium text-sm">Expense Changes</h4>
                          {expenseChanges.length === 0 ? (
                            <p className="text-xs text-muted-foreground">No expense changes detected</p>
                          ) : (
                            <div className="space-y-1">
                              {expenseChanges.map((change, changeIndex) => (
                                <div key={changeIndex} className="text-xs">
                                  {change.type === 'added' && (
                                    <div className="text-green-600">
                                      + {change.expense.name}: {formatCurrency(change.expense.price)}
                                    </div>
                                  )}
                                  {change.type === 'removed' && (
                                    <div className="text-red-600">
                                      - {change.expense.name}: {formatCurrency(change.expense.price)}
                                    </div>
                                  )}
                                  {change.type === 'changed' && (
                                    <div className="text-blue-600">
                                      ~ {change.expense.name}: {formatCurrency(change.previousPrice!)} → {formatCurrency(change.expense.price)}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </PopoverContent>
                    </Popover>
                  )}
                </div>
              </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Salary:</span>
                <span className="font-medium text-muted-foreground">
                  {formatCurrency(month.salary)}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Expenses:</span>
                <span className="font-medium text-red-600">
                  -{formatCurrency(month.totalExpenses)}
                </span>
              </div>
              
              <div className="border-t pt-2">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Net Amount:</span>
                  <span className={`font-bold ${month.netAmount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(month.netAmount)}
                  </span>
                </div>
              </div>
              
              {month.totalExpenses > 0 && (
                <div className="pt-2">
                  <div className="text-xs text-muted-foreground mb-1">
                    Expense Ratio: {((month.totalExpenses / month.salary) * 100).toFixed(1)}%
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-red-500 h-2 rounded-full" 
                      style={{ 
                        width: `${Math.min((month.totalExpenses / month.salary) * 100, 100)}%` 
                      }}
                    ></div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          )
        })}
      </div>
    </div>
  )
}