'use client'

import type { ImgHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface ImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  base64?: string
  mediaType?: string
  uint8Array?: Uint8Array
}

function Image({
  base64,
  mediaType = 'image/jpeg',
  src,
  alt = '',
  className,
  ...props
}: ImageProps) {
  // If base64 is provided, construct a data URL
  const imageSrc = base64 ? `data:${mediaType};base64,${base64}` : src

  return (
    <img
      src={imageSrc}
      alt={alt}
      className={cn('object-cover', className)}
      {...props}
    />
  )
}

export { Image }
export type { ImageProps }
