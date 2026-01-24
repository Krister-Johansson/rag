import { useEffect, useRef } from 'react'
import { cancel, format, render } from 'timeago.js'

// Utility function to format time ago (non-reactive)
export function formatTimeAgo(datetime: Date | number | string): string {
  const date =
    datetime instanceof Date
      ? datetime
      : typeof datetime === 'number'
        ? new Date(datetime)
        : new Date(datetime)
  return format(date, 'en_US')
}

interface TimeAgoProps {
  datetime: Date | number | string
  className?: string
}

export function TimeAgo({ datetime, className }: TimeAgoProps) {
  const ref = useRef<HTMLTimeElement>(null)

  useEffect(() => {
    const node = ref.current
    if (node) {
      // Start live updating
      render(node, 'en_US')

      return () => {
        // Cleanup: stop updating this element
        cancel(node)
      }
    }
  }, [datetime])

  // Convert to ISO string for the datetime attribute
  const isoString =
    datetime instanceof Date
      ? datetime.toISOString()
      : typeof datetime === 'number'
        ? new Date(datetime).toISOString()
        : datetime

  return (
    <time ref={ref} dateTime={isoString} className={className}>
      {/* Initial render will be replaced by timeago.js */}
    </time>
  )
}
