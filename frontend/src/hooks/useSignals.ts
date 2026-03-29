/**
 * useSignals.ts — Fetches AI signal for a symbol, auto-refreshes
 */
import { useState, useEffect, useCallback } from 'react'
import { marketApi, type AISignal } from '../services/api'

export function useSignals(symbol: string) {
  const [signal,  setSignal]  = useState<AISignal | null>(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState<string | null>(null)

  const fetch = useCallback(async () => {
    if (!symbol) return
    setLoading(true)
    setError(null)
    try {
      const data = await marketApi.getSignal(symbol)
      setSignal(data)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [symbol])

  useEffect(() => {
    fetch()
    // Re-fetch every 30s
    const id = setInterval(fetch, 30_000)
    return () => clearInterval(id)
  }, [fetch])

  return { signal, loading, error, refetch: fetch }
}
