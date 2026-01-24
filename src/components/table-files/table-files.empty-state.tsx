import { FileTextIcon } from 'lucide-react'
import { ButtonUpload } from '@/components/button-upload'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'

export function TableFilesEmptyState() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FileTextIcon />
        </EmptyMedia>
        <EmptyTitle>No files uploaded</EmptyTitle>
        <EmptyDescription>
          Upload files to build your knowledge base
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <ButtonUpload />
      </EmptyContent>
    </Empty>
  )
}
