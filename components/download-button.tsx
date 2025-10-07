"use client"

import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import { downloadData } from "@/lib/data-manager"
import { useDataContext } from "@/lib/data-context"

export function DownloadButton() {
  const { hasChanges, markAsExported } = useDataContext()

  const handleDownload = () => {
    downloadData()
    markAsExported()
  }

  if (!hasChanges) return null

  return (
    <Button 
      onClick={handleDownload}
      variant="destructive"
      size="sm"
    >
      <Download className="h-4 w-4 mr-2" />
      Download Data
    </Button>
  )
}