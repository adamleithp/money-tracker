"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { hasDataChanged, markDataAsChanged } from "@/lib/data-manager"

interface DataContextType {
  hasChanges: boolean
  markAsChanged: () => void
  markAsExported: () => void
  refreshChangeStatus: () => void
}

const DataContext = createContext<DataContextType | undefined>(undefined)

export function DataProvider({ children }: { children: ReactNode }) {
  const [hasChanges, setHasChanges] = useState(false)

  const refreshChangeStatus = () => {
    setHasChanges(hasDataChanged())
  }

  const markAsChanged = () => {
    markDataAsChanged()
    setHasChanges(true)
  }

  const markAsExported = () => {
    const { markDataAsExported } = require("@/lib/data-manager")
    markDataAsExported()
    setHasChanges(false)
  }

  useEffect(() => {
    refreshChangeStatus()
  }, [])

  useEffect(() => {
    const handleStorageChange = () => {
      refreshChangeStatus()
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  return (
    <DataContext.Provider value={{
      hasChanges,
      markAsChanged,
      markAsExported,
      refreshChangeStatus
    }}>
      {children}
    </DataContext.Provider>
  )
}

export function useDataContext() {
  const context = useContext(DataContext)
  if (context === undefined) {
    throw new Error('useDataContext must be used within a DataProvider')
  }
  return context
}