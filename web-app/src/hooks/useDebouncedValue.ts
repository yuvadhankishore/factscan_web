import { useEffect, useState } from 'react'

/**
 * Returns a debounced copy of `value` after `delayMs` of inactivity.
 * Avoids extra timer churn on initial mount when value matches initial state.
 */
export function useDebouncedValue<T>(value: T, delayMs = 220): T {
  const [debounced, setDebounced] = useState<T>(value)

  useEffect(() => {
    if (debounced === value) return
    const timer = window.setTimeout(() => {
      setDebounced(value)
    }, delayMs)
    return () => window.clearTimeout(timer)
  }, [debounced, value, delayMs])

  return debounced
}
