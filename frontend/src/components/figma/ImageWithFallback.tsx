import React, { useEffect, useState } from 'react'
import { IMAGES } from '../../config/images'

type ImageWithFallbackProps = React.ImgHTMLAttributes<HTMLImageElement> & {
  /** Shown when src is missing or fails to load. Defaults to the branded product placeholder. */
  fallbackSrc?: string
}

export function ImageWithFallback({ fallbackSrc = IMAGES.productPlaceholder, ...props }: ImageWithFallbackProps) {
  const [didError, setDidError] = useState(false)

  // A new image source deserves a fresh attempt
  useEffect(() => {
    setDidError(false)
  }, [props.src])

  const { src, alt, onError, ...rest } = props
  const useFallback = didError || !src

  return (
    <img
      {...rest}
      src={useFallback ? fallbackSrc : src}
      alt={alt}
      data-fallback={useFallback ? 'true' : undefined}
      onError={(event) => {
        if (!useFallback) setDidError(true)
        onError?.(event)
      }}
    />
  )
}
