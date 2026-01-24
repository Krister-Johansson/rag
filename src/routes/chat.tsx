import { Outlet, createFileRoute, useMatch } from '@tanstack/react-router'
import { Chat } from '@/components/chat'

export const Route = createFileRoute('/chat')({ component: ChatLayout })

function ChatLayout() {
  const childMatch = useMatch({ from: '/chat/$threadId', shouldThrow: false })

  if (childMatch) {
    return <Outlet />
  }

  return <Chat />
}
