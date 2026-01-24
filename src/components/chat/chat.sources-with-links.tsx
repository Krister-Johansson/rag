import { useQuery } from 'convex/react'
import { api } from 'convex/_generated/api'
import {
  Source,
  Sources,
  SourcesContent,
  SourcesTrigger,
} from '@/components/ai-elements/sources'

export type ChatSource = { id: string; title: string; fileId: string | null }

export function ChatSourcesWithLinks({
  sources,
  fileIds,
}: {
  sources: Array<ChatSource>
  fileIds: Array<string>
}) {
  const fileUrls = useQuery(
    api.files.getFileUrls,
    fileIds.length > 0 ? { fileIds } : 'skip',
  )

  return (
    <Sources defaultOpen={false}>
      <SourcesTrigger count={sources.length} />
      <SourcesContent>
        {sources.map((source) => {
          const downloadUrl =
            source.fileId && fileUrls ? fileUrls[source.fileId] : null
          return (
            <Source
              key={source.id}
              title={source.title}
              href={downloadUrl ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              download
            />
          )
        })}
      </SourcesContent>
    </Sources>
  )
}
