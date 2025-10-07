"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { saveSalary } from "@/lib/salary-utils"
import { formatCurrency } from "@/lib/expense-utils"
import { Edit, Check, X } from "lucide-react"

interface SalaryInputProps {
  currentSalary: number
  onSalaryUpdate: (salary: number) => void
}

export function SalaryInput({ currentSalary, onSalaryUpdate }: SalaryInputProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [salaryInput, setSalaryInput] = useState((currentSalary || 0).toString())

  const handleEdit = () => {
    setSalaryInput((currentSalary || 0).toString())
    setIsEditing(true)
  }

  const handleSave = () => {
    const newSalary = parseFloat(salaryInput)
    if (!isNaN(newSalary) && newSalary >= 0) {
      saveSalary(newSalary)
      onSalaryUpdate(newSalary)
      setIsEditing(false)
    }
  }

  const handleCancel = () => {
    setSalaryInput((currentSalary || 0).toString())
    setIsEditing(false)
  }

  if ((currentSalary || 0) === 0 && !isEditing) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Set Your Monthly Salary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="salary">Monthly Salary</Label>
            <Input
              id="salary"
              type="number"
              step="0.01"
              min="0"
              value={salaryInput}
              onChange={(e) => setSalaryInput(e.target.value)}
              placeholder="Enter your monthly salary"
            />
          </div>
          <Button onClick={handleSave}>
            Save Salary
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Monthly Salary
          {!isEditing && (
            <Button variant="outline" size="sm" onClick={handleEdit}>
              <Edit className="h-4 w-4 mr-1" />
              Edit
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isEditing ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="salary-edit">Monthly Salary</Label>
              <Input
                id="salary-edit"
                type="number"
                step="0.01"
                min="0"
                value={salaryInput}
                onChange={(e) => setSalaryInput(e.target.value)}
                placeholder="Enter your monthly salary"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSave} size="sm">
                <Check className="h-4 w-4 mr-1" />
                Save
              </Button>
              <Button variant="outline" onClick={handleCancel} size="sm">
                <X className="h-4 w-4 mr-1" />
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-2xl font-bold text-green-600">
            {formatCurrency(currentSalary)}
          </div>
        )}
      </CardContent>
    </Card>
  )
}