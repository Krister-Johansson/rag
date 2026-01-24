import { Suspense } from 'react'
import { convexQuery } from '@convex-dev/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { api } from 'convex/_generated/api'
import { ButtonUpload } from '@/components/button-upload'
import { TableFiles, TableFilesSkeleton } from '@/components/table-files'

export const Route = createFileRoute('/')({
  loader: async (opts) => {
    await opts.context.queryClient.ensureQueryData(
      convexQuery(api.files.listFiles, {}),
    )
  },
  component: Page,
})

function Page() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Ingested Content
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your RAG knowledge base
          </p>
        </div>

        <ButtonUpload />
      </header>
      <main className="flex-1 p-6">
        <Suspense fallback={<TableFilesSkeleton />}>
          <TableFiles />
        </Suspense>
      </main>
    </div>
  )
}
