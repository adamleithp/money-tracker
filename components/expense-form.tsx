"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { format } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Expense } from "@/app/expenses/page"

interface ExpenseFormProps {
  expense?: Expense | null
  onSubmit: (expense: Omit<Expense, "id" | "createdAt">) => void
  onCancel: () => void
}

export function ExpenseForm({ expense, onSubmit, onCancel }: ExpenseFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    startDate: undefined as Date | undefined,
    endDate: undefined as Date | undefined,
    recurringPeriod: "" as "" | "daily" | "weekly" | "monthly" | "yearly",
    recurringDay: "",
    notes: "",
  })

  useEffect(() => {
    if (expense) {
      setFormData({
        name: expense.name,
        price: expense.price.toString(),
        startDate: expense.startDate ? new Date(expense.startDate) : undefined,
        endDate: expense.endDate ? new Date(expense.endDate) : undefined,
        recurringPeriod: expense.recurringPeriod || "",
        recurringDay: expense.recurringDay ? expense.recurringDay.toString() : "",
        notes: expense.notes || "",
      })
    }
  }, [expense])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name || !formData.price) {
      return
    }

    const price = parseFloat(formData.price)
    if (isNaN(price) || price <= 0) {
      return
    }

    if (formData.recurringPeriod && !formData.recurringDay) {
      return
    }

    const recurringDay = formData.recurringDay ? parseInt(formData.recurringDay) : undefined
    if (formData.recurringPeriod && (isNaN(recurringDay!) || recurringDay! < 1 || recurringDay! > 31)) {
      return
    }

    onSubmit({
      name: formData.name,
      price,
      startDate: formData.startDate?.toISOString(),
      endDate: formData.endDate?.toISOString(),
      recurringPeriod: formData.recurringPeriod || undefined,
      recurringDay: recurringDay,
      notes: formData.notes || undefined,
    })
  }

  const handleReset = () => {
    setFormData({
      name: "",
      price: "",
      startDate: undefined,
      endDate: undefined,
      recurringPeriod: "",
      recurringDay: "",
      notes: "",
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Name *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Expense name"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="price">Price *</Label>
        <Input
          id="price"
          type="number"
          step="0.01"
          min="0"
          value={formData.price}
          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
          placeholder="0.00"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Start Date {formData.recurringPeriod && "(Optional)"}</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !formData.startDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {formData.startDate ? format(formData.startDate, "PPP") : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={formData.startDate}
                onSelect={(date) => setFormData({ ...formData, startDate: date })}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="space-y-2">
          <Label>End Date {formData.recurringPeriod && "(Optional)"}</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !formData.endDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {formData.endDate ? format(formData.endDate, "PPP") : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={formData.endDate}
                onSelect={(date) => setFormData({ ...formData, endDate: date })}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="recurring">Recurring Period</Label>
        <Select
          value={formData.recurringPeriod}
          onValueChange={(value) => setFormData({ ...formData, recurringPeriod: value as any })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select recurring period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="daily">Daily</SelectItem>
            <SelectItem value="weekly">Weekly</SelectItem>
            <SelectItem value="monthly">Monthly</SelectItem>
            <SelectItem value="yearly">Yearly</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {formData.recurringPeriod && (
        <div className="space-y-2">
          <Label htmlFor="recurringDay">Day of Month *</Label>
          <Input
            id="recurringDay"
            type="number"
            min="1"
            max="31"
            value={formData.recurringDay}
            onChange={(e) => setFormData({ ...formData, recurringDay: e.target.value })}
            placeholder="1-31"
            required
          />
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Additional notes about this expense"
          rows={3}
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="button" variant="outline" onClick={handleReset}>
          Reset
        </Button>
        <Button type="submit">
          {expense ? "Update" : "Add"} Expense
        </Button>
      </div>
    </form>
  )
}