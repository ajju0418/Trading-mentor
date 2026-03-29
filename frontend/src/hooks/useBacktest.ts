/**
 * useBacktest.ts — Runs a backtest via the API
 */
import { useState, useCallback } from 'react'
import { marketApi, type BacktestResult } from '../services/api'

export interface BacktestParams {
  symbol:   string
  strategy: string
  start:    string
  end:      string
}

export function useBacktest() {
  const [result,  setResult]  = useState<BacktestResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState<string | null>(null)

  const run = useCallback(async (params: BacktestParams) => {
    setLoading(true)
    setResult(null)
    setError(null)
    try {
      const data = await marketApi.runBacktest(params)
      setResult(data)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  return { result, loading, error, run }
}
