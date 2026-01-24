import { createFileRoute } from '@tanstack/react-router'
import { Chat } from '@/components/chat'

export const Route = createFileRoute('/chat/$threadId')({
  component: ChatThreadRoute,
})

function ChatThreadRoute() {
  const { threadId } = Route.useParams()
  return <Chat threadId={threadId} />
}
