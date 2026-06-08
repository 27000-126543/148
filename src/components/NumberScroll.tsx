import { useEffect, useState, useRef } from 'react'
import { cn } from '@/lib/utils'

interface NumberScrollProps {
  value: number
  duration?: number
  format?: boolean
  unit?: string
  prefix?: string
  decimals?: number
  className?: string
}

export default function NumberScroll({
  value,
  duration = 1000,
  format = true,
  unit,
  prefix,
  decimals = 0,
  className,
}: NumberScrollProps) {
  const [displayValue, setDisplayValue] = useState(0)
  const startTimeRef = useRef<number | null>(null)
  const startValueRef = useRef(0)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    startValueRef.current = displayValue
    startTimeRef.current = null

    const animate = (timestamp: number) => {
      if (startTimeRef.current === null) {
        startTimeRef.current = timestamp
      }

      const progress = Math.min((timestamp - startTimeRef.current) / duration, 1)
      const easeProgress = 1 - Math.pow(1 - progress, 3)
      const currentValue =
        startValueRef.current + (value - startValueRef.current) * easeProgress

      setDisplayValue(currentValue)

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate)
      }
    }

    rafRef.current = requestAnimationFrame(animate)

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
      }
    }
  }, [value, duration])

  const formatNumber = (num: number) => {
    const fixed = num.toFixed(decimals)
    if (format) {
      return parseFloat(fixed).toLocaleString('zh-CN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    }
    return fixed
  }

  return (
    <span className={cn('inline-flex items-baseline', className)}>
      {prefix && <span className="mr-1">{prefix}</span>}
      <span>{formatNumber(displayValue)}</span>
      {unit && <span className="ml-1 text-sm font-normal">{unit}</span>}
    </span>
  )
}
