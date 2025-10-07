import { MonthlyData } from "@/lib/monthly-calculations"
import { formatCurrency } from "@/lib/expense-utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface MonthlyOverviewProps {
  monthlyData: MonthlyData[]
}

export function MonthlyOverview({ monthlyData }: MonthlyOverviewProps) {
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
        {monthlyData.map((month) => (
          <Card key={month.month} className={month.netAmount < 0 ? "border-red-200" : ""}>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">{month.displayName}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Salary:</span>
                <span className="font-medium text-green-600">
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
        ))}
      </div>
    </div>
  )
}