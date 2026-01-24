import { useState } from 'react'
import { Link, useRouterState } from '@tanstack/react-router'
import { useMutation, usePaginatedQuery } from 'convex/react'
import {
  FileTextIcon,
  LoaderIcon,
  MessageSquareIcon,
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from 'lucide-react'
import { api } from '../../convex/_generated/api'
import { TimeAgo } from '@/components/time-ago'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from '@/components/ui/sidebar'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const navItems = [
  {
    title: 'Content',
    href: '/',
    icon: FileTextIcon,
  },
  {
    title: 'Chat',
    href: '/chat',
    icon: MessageSquareIcon,
  },
]

export function AppSidebar() {
  const routerState = useRouterState()
  const currentPath = routerState.location.pathname

  // Fetch threads from Convex
  const {
    results: threads,
    status,
    loadMore,
  } = usePaginatedQuery(api.chat.listThreads, {}, { initialNumItems: 20 })

  // Mutations
  const updateThreadTitle = useMutation(api.chat.updateThreadTitle)
  const deleteThread = useMutation(api.chat.deleteThread)

  // Dialog state for rename
  const [renameDialog, setRenameDialog] = useState<{
    open: boolean
    threadId: string
    title: string
  }>({ open: false, threadId: '', title: '' })

  const handleRename = async () => {
    if (renameDialog.threadId && renameDialog.title.trim()) {
      await updateThreadTitle({
        threadId: renameDialog.threadId,
        title: renameDialog.title.trim(),
      })
      setRenameDialog({ open: false, threadId: '', title: '' })
    }
  }

  const handleDelete = async (threadId: string) => {
    await deleteThread({ threadId })
  }

  return (
    <>
      <Sidebar>
        <SidebarHeader className="border-b border-sidebar-border px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <FileTextIcon className="size-4" />
            </div>
            <span className="text-lg font-semibold">RAG</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Navigation</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navItems.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={currentPath === item.href}
                      tooltip={item.title}
                    >
                      <Link to={item.href}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarSeparator />

          <SidebarGroup className="flex-1">
            <SidebarGroupLabel>Conversations</SidebarGroupLabel>
            <SidebarGroupAction asChild>
              <Link to="/chat" title="New Chat">
                <PlusIcon className="size-4" />
              </Link>
            </SidebarGroupAction>
            <SidebarGroupContent>
              <ScrollArea className="h-[calc(100vh-280px)]">
                <SidebarMenu>
                  {status === 'LoadingFirstPage' ? (
                    <div className="flex items-center justify-center py-4">
                      <LoaderIcon className="size-4 animate-spin text-muted-foreground" />
                    </div>
                  ) : threads.length === 0 ? (
                    <div className="px-4 py-4 text-center text-sm text-muted-foreground">
                      No conversations yet
                    </div>
                  ) : (
                    threads.map((thread) => (
                      <SidebarMenuItem key={thread._id}>
                        <SidebarMenuButton
                          asChild
                          size="lg"
                          className="h-auto py-2"
                          isActive={currentPath === `/chat/${thread._id}`}
                        >
                          <Link
                            to="/chat/$threadId"
                            params={{ threadId: thread._id }}
                          >
                            <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
                              <span className="w-full truncate font-medium text-foreground">
                                {thread.title || 'New Chat'}
                              </span>
                              <TimeAgo
                                datetime={thread._creationTime}
                                className="text-xs text-muted-foreground"
                              />
                            </div>
                          </Link>
                        </SidebarMenuButton>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <SidebarMenuAction showOnHover>
                              <MoreHorizontalIcon className="size-4" />
                              <span className="sr-only">More options</span>
                            </SidebarMenuAction>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent side="right" align="start">
                            <DropdownMenuItem
                              onClick={() =>
                                setRenameDialog({
                                  open: true,
                                  threadId: thread._id,
                                  title: thread.title || '',
                                })
                              }
                            >
                              <PencilIcon className="size-4" />
                              Rename
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              variant="destructive"
                              onClick={() => handleDelete(thread._id)}
                            >
                              <Trash2Icon className="size-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </SidebarMenuItem>
                    ))
                  )}
                  {status === 'CanLoadMore' && (
                    <button
                      onClick={() => loadMore(20)}
                      className="w-full py-2 text-center text-sm text-muted-foreground hover:text-foreground"
                    >
                      Load more...
                    </button>
                  )}
                </SidebarMenu>
              </ScrollArea>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>

      {/* Rename Dialog */}
      <Dialog
        open={renameDialog.open}
        onOpenChange={(open) => setRenameDialog((prev) => ({ ...prev, open }))}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Conversation</DialogTitle>
          </DialogHeader>
          <Input
            value={renameDialog.title}
            onChange={(e) =>
              setRenameDialog((prev) => ({ ...prev, title: e.target.value }))
            }
            placeholder="Enter new title..."
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleRename()
              }
            }}
          />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() =>
                setRenameDialog({ open: false, threadId: '', title: '' })
              }
            >
              Cancel
            </Button>
            <Button onClick={handleRename}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
