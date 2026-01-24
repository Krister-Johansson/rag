'use client'

import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface LoaderProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg'
}

function Loader({ size = 'md', className, ...props }: LoaderProps) {
  const dotSize = {
    sm: 'size-1.5',
    md: 'size-2',
    lg: 'size-2.5',
  }[size]

  const gap = {
    sm: 'gap-1',
    md: 'gap-1.5',
    lg: 'gap-2',
  }[size]

  return (
    <div
      className={cn('flex items-center', gap, className)}
      role="status"
      aria-label="Loading"
      {...props}
    >
      <div
        className={cn(
          dotSize,
          'animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:-0.3s]',
        )}
      />
      <div
        className={cn(
          dotSize,
          'animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:-0.15s]',
        )}
      />
      <div
        className={cn(
          dotSize,
          'animate-bounce rounded-full bg-muted-foreground/60',
        )}
      />
    </div>
  )
}

export { Loader }
