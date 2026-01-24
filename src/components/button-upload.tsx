import { File, PlusIcon, Upload, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useAction, useMutation } from 'convex/react'
import { api } from 'convex/_generated/api'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog'
import { Button } from './ui/button'
import { ScrollArea } from './ui/scroll-area'
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip'
import { Progress } from './ui/progress'
import type { Id } from 'convex/_generated/dataModel'
import type { UploadStatus } from '@/lib/constants'
import { UPLOAD_STATUS, UPLOAD_STATUS_CONFIG } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface UploadWithProgressOptions {
  url: string
  file: File
  onProgress: (progress: number) => void
}

function uploadWithProgress({
  url,
  file,
  onProgress,
}: UploadWithProgressOptions): Promise<{ storageId: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()

    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) {
        const progress = Math.round((event.loaded / event.total) * 100)
        onProgress(progress)
      }
    })

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response = JSON.parse(xhr.responseText)
          resolve(response)
        } catch {
          reject(new Error('Failed to parse response'))
        }
      } else {
        reject(new Error(`Upload failed: ${xhr.statusText}`))
      }
    })

    xhr.addEventListener('error', () => {
      reject(new Error('Upload failed'))
    })

    xhr.addEventListener('abort', () => {
      reject(new Error('Upload aborted'))
    })

    xhr.open('POST', url)
    xhr.setRequestHeader('Content-Type', file.type)
    xhr.send(file)
  })
}

interface FileUpload {
  id: string
  file: File
  progress: number
  status: UploadStatus
}

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

export function ButtonUpload() {
  const generateUploadUrl = useMutation(api.upload.generateUploadUrl)
  const saveFile = useMutation(api.files.saveFile)
  const analyzeFile = useAction(api.files.analyzeFile)

  const [isOpen, setIsOpen] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<Array<File>>([])
  const [uploads, setUploads] = useState<Array<FileUpload>>([])
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const hasSelectedFiles = selectedFiles.length > 0
  const isShowingUploads = uploads.length > 0

  // Auto-close when all uploads complete
  const allUploadsComplete =
    uploads.length > 0 &&
    uploads.every((u) => u.status === UPLOAD_STATUS.complete)

  useEffect(() => {
    if (allUploadsComplete) {
      // Small delay so user can see completion
      const timer = setTimeout(() => {
        setIsOpen(false)
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [allUploadsComplete])

  const updateUploadProgress = useCallback((id: string, progress: number) => {
    setUploads((prev) =>
      prev.map((u) => (u.id === id ? { ...u, progress } : u)),
    )
  }, [])

  const updateUploadStatus = useCallback((id: string, status: UploadStatus) => {
    setUploads((prev) => prev.map((u) => (u.id === id ? { ...u, status } : u)))
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files)
      setSelectedFiles((prev) => [...prev, ...files])
      e.target.value = ''
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      setSelectedFiles((prev) => [...prev, ...files])
    }
  }

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open)
    if (!open) {
      // Reset state when dialog closes
      setSelectedFiles([])
      setUploads([])
      setIsDragging(false)
      setIsUploading(false)
    }
  }

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return

    // Create upload entries
    const newUploads: Array<FileUpload> = selectedFiles.map((file) => ({
      id: crypto.randomUUID(),
      file,
      progress: 0,
      status: UPLOAD_STATUS.pending,
    }))

    setUploads(newUploads)
    setSelectedFiles([])
    setIsUploading(true)

    // Upload files sequentially
    for (const upload of newUploads) {
      updateUploadStatus(upload.id, UPLOAD_STATUS.uploading)

      try {
        const postUrl = await generateUploadUrl()
        const response = await uploadWithProgress({
          url: postUrl,
          file: upload.file,
          onProgress: (progress) => {
            updateUploadProgress(upload.id, progress)
          },
        })

        // Save the file record to the database
        const fileId = await saveFile({
          storageId: response.storageId as Id<'_storage'>,
          fileName: upload.file.name,
          mimeType: upload.file.type || 'application/octet-stream',
          size: upload.file.size,
        })

        // Trigger AI analysis in background (don't wait for it)
        analyzeFile({ fileId }).catch(() => {
          // Error handling is done in the action
        })

        updateUploadStatus(upload.id, UPLOAD_STATUS.complete)
      } catch {
        updateUploadStatus(upload.id, UPLOAD_STATUS.error)
      }
    }

    setIsUploading(false)
  }

  const removeSelectedFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <PlusIcon className="size-4" />
          Add Content
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Upload Files</DialogTitle>
          <DialogDescription>
            {isShowingUploads
              ? 'Uploading your files...'
              : 'Select files to add to your knowledge base'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Show drop zone only when not uploading */}
          {!isShowingUploads && (
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={cn(
                'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors',
                isDragging
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50 hover:bg-muted/50',
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />
              <Upload
                className={cn(
                  'h-10 w-10 mx-auto mb-3',
                  isDragging ? 'text-primary' : 'text-muted-foreground',
                )}
              />
              <p className="text-sm font-medium text-foreground">
                {isDragging ? 'Drop files here' : 'Click to select files'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                or drag and drop your files here
              </p>
            </div>
          )}

          {/* Selected files list */}
          {hasSelectedFiles && !isShowingUploads && (
            <ScrollArea className="h-[200px] w-full rounded-md border p-2">
              <div className="space-y-2 pr-3">
                {selectedFiles.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10">
                      <File className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <p className="text-sm font-medium truncate max-w-[280px] cursor-default">
                            {file.name}
                          </p>
                        </TooltipTrigger>
                        <TooltipContent>{file.name}</TooltipContent>
                      </Tooltip>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={() => removeSelectedFile(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}

          {/* Upload progress list */}
          {isShowingUploads && (
            <ScrollArea className="h-[200px] w-full rounded-md border p-2">
              <div className="space-y-2 pr-3">
                {uploads.map((upload) => {
                  const statusConfig = UPLOAD_STATUS_CONFIG[upload.status]
                  const StatusIcon = statusConfig.icon

                  return (
                    <div
                      key={upload.id}
                      className="space-y-2 p-3 bg-muted/50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-md',
                            statusConfig.bgColor,
                          )}
                        >
                          <StatusIcon
                            className={cn(
                              'h-4 w-4',
                              statusConfig.color,
                              statusConfig.isLoading && 'animate-spin',
                            )}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <p className="text-sm font-medium truncate max-w-[280px] cursor-default">
                                {upload.file.name}
                              </p>
                            </TooltipTrigger>
                            <TooltipContent>{upload.file.name}</TooltipContent>
                          </Tooltip>
                          <p className="text-xs text-muted-foreground">
                            {upload.status === UPLOAD_STATUS.uploading
                              ? `Uploading... ${upload.progress}%`
                              : statusConfig.label}
                          </p>
                        </div>
                      </div>
                      {upload.status === UPLOAD_STATUS.uploading && (
                        <Progress value={upload.progress} className="h-1.5" />
                      )}
                    </div>
                  )
                })}
              </div>
            </ScrollArea>
          )}
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={isUploading}>
              Cancel
            </Button>
          </DialogClose>
          {!isShowingUploads && (
            <Button onClick={handleUpload} disabled={!hasSelectedFiles}>
              <Upload className="h-4 w-4 mr-2" />
              Upload {selectedFiles.length || ''} file
              {selectedFiles.length !== 1 ? 's' : ''}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
