"use client"

import { useState, useEffect, DragEvent } from "react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Upload, FileX, CheckCircle } from "lucide-react"
import { validateImportData, importData, AppData, hasDataChanged } from "@/lib/data-manager"
import { useDataContext } from "@/lib/data-context"

export function DataImport() {
  const [isDragOver, setIsDragOver] = useState(false)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [pendingData, setPendingData] = useState<AppData | null>(null)
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  
  const { refreshChangeStatus } = useDataContext()

  // Prevent default drag behavior on the document
  useEffect(() => {
    const preventDefault = (e: DragEvent) => {
      e.preventDefault()
    }

    const handleDragEnter = (e: DragEvent) => {
      e.preventDefault()
      setIsDragOver(true)
    }

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault()
      // Only hide overlay if leaving the document entirely
      if (e.clientX === 0 && e.clientY === 0) {
        setIsDragOver(false)
      }
    }

    const handleDrop = (e: DragEvent) => {
      e.preventDefault()
      setIsDragOver(false)
      
      const files = Array.from(e.dataTransfer?.files || [])
      const jsonFile = files.find(file => file.type === 'application/json' || file.name.endsWith('.json'))
      
      if (jsonFile) {
        processFile(jsonFile)
      } else if (files.length > 0) {
        setImportStatus('error')
        setErrorMessage('Please drop a JSON file')
        setTimeout(() => setImportStatus('idle'), 3000)
      }
    }

    // Add listeners to document to catch all drag events
    document.addEventListener('dragover', preventDefault)
    document.addEventListener('dragenter', handleDragEnter)
    document.addEventListener('dragleave', handleDragLeave)
    document.addEventListener('drop', handleDrop)

    return () => {
      document.removeEventListener('dragover', preventDefault)
      document.removeEventListener('dragenter', handleDragEnter)
      document.removeEventListener('dragleave', handleDragLeave)
      document.removeEventListener('drop', handleDrop)
    }
  }, [])


  const processFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string)
        
        if (!validateImportData(data)) {
          setImportStatus('error')
          setErrorMessage('Invalid file format')
          setTimeout(() => setImportStatus('idle'), 3000)
          return
        }

        // Check if user has existing data
        if (hasDataChanged()) {
          setPendingData(data)
          setShowConfirmDialog(true)
        } else {
          performImport(data)
        }
      } catch (error) {
        setImportStatus('error')
        setErrorMessage('Invalid JSON file')
        setTimeout(() => setImportStatus('idle'), 3000)
      }
    }
    reader.readAsText(file)
  }

  const performImport = (data: AppData) => {
    try {
      importData(data)
      setImportStatus('success')
      refreshChangeStatus()
      setTimeout(() => setImportStatus('idle'), 3000)
      
      // Reload the page to refresh all components
      window.location.reload()
    } catch (error) {
      setImportStatus('error')
      setErrorMessage('Failed to import data')
      setTimeout(() => setImportStatus('idle'), 3000)
    }
  }

  const handleConfirmImport = () => {
    if (pendingData) {
      performImport(pendingData)
      setPendingData(null)
      setShowConfirmDialog(false)
    }
  }

  const handleCancelImport = () => {
    setPendingData(null)
    setShowConfirmDialog(false)
  }

  return (
    <>
      <div
        className={`fixed inset-0 pointer-events-none transition-all duration-200 ${
          isDragOver 
            ? 'bg-blue-500/20 pointer-events-auto' 
            : 'bg-transparent'
        }`}
      >
        {isDragOver && (
          <div className="flex items-center justify-center h-full">
            <div className="bg-white rounded-lg shadow-lg p-8 border-2 border-blue-500 border-dashed">
              <Upload className="h-12 w-12 text-blue-500 mx-auto mb-4" />
              <p className="text-lg font-medium text-center">Drop JSON file to import</p>
            </div>
          </div>
        )}
      </div>

      {importStatus !== 'idle' && (
        <div className={`fixed bottom-4 left-4 p-4 rounded-lg shadow-lg ${
          importStatus === 'success' ? 'bg-green-500' : 'bg-red-500'
        } text-white`}>
          <div className="flex items-center gap-2">
            {importStatus === 'success' ? (
              <CheckCircle className="h-5 w-5" />
            ) : (
              <FileX className="h-5 w-5" />
            )}
            <span>
              {importStatus === 'success' ? 'Data imported successfully!' : errorMessage}
            </span>
          </div>
        </div>
      )}

      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Data Import</DialogTitle>
            <DialogDescription>
              You have unsaved changes. Are you sure you want to discard your current data and import the new file?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={handleCancelImport}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmImport}>
              Import & Discard Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}