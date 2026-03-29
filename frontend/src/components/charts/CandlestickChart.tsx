/**
 * CandlestickChart.tsx — Lightweight-charts candlestick with EMA/BB overlays
 */
import React, { useEffect, useRef, memo } from 'react'
import {
  createChart, ColorType, CandlestickSeries, LineSeries,
  type IChartApi, type ISeriesApi,
} from 'lightweight-charts'
import type { OHLCVBar } from '../../services/api'
import { ChartSkeleton } from '../ui/Loader'

interface CandlestickChartProps {
  data:       OHLCVBar[]
  height?:    number
  ema20?:     { time: number; value: number }[]
  ema50?:     { time: number; value: number }[]
  bbUpper?:   { time: number; value: number }[]
  bbLower?:   { time: number; value: number }[]
  signals?:   { time: number; position: 'aboveBar' | 'belowBar'; shape: 'arrowDown' | 'arrowUp'; color: string; text: string }[]
}

const CandlestickChart = memo(function CandlestickChart({
  data, height = 360, ema20, ema50, bbUpper, bbLower,
}: CandlestickChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef     = useRef<IChartApi | null>(null)

  useEffect(() => {
    if (!containerRef.current || data.length === 0) return
    const el = containerRef.current

    const chart = createChart(el, {
      width:  el.clientWidth,
      height,
      layout:  { background: { type: ColorType.Solid, color: 'transparent' }, textColor: '#64748b' },
      grid:    { vertLines: { color: 'rgba(255,255,255,0.04)' }, horzLines: { color: 'rgba(255,255,255,0.04)' } },
      crosshair: { mode: 1 },
      rightPriceScale: { borderColor: 'rgba(255,255,255,0.06)' },
      timeScale: { borderColor: 'rgba(255,255,255,0.06)', timeVisible: true },
      handleScroll: true, handleScale: true,
    })
    chartRef.current = chart

    // Candlestick series
    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor:       '#00e676',
      downColor:     '#ff3d57',
      borderVisible: false,
      wickUpColor:   '#00e676',
      wickDownColor: '#ff3d57',
    })
    candleSeries.setData(data.map(b => ({ time: b.time as any, open: b.open, high: b.high, low: b.low, close: b.close })))

    // EMA 20
    if (ema20?.length) {
      const ema20Series = chart.addSeries(LineSeries, { color: '#ffd600', lineWidth: 1, priceLineVisible: false, lastValueVisible: false })
      ema20Series.setData(ema20.map(d => ({ time: d.time as any, value: d.value })))
    }

    // EMA 50
    if (ema50?.length) {
      const ema50Series = chart.addSeries(LineSeries, { color: '#3d82f6', lineWidth: 1, priceLineVisible: false, lastValueVisible: false })
      ema50Series.setData(ema50.map(d => ({ time: d.time as any, value: d.value })))
    }

    // Bollinger Bands
    if (bbUpper?.length && bbLower?.length) {
      const upperSeries = chart.addSeries(LineSeries, { color: 'rgba(139,92,246,0.5)', lineWidth: 1, priceLineVisible: false, lastValueVisible: false, lineStyle: 2 })
      const lowerSeries = chart.addSeries(LineSeries, { color: 'rgba(139,92,246,0.5)', lineWidth: 1, priceLineVisible: false, lastValueVisible: false, lineStyle: 2 })
      upperSeries.setData(bbUpper.map(d => ({ time: d.time as any, value: d.value })))
      lowerSeries.setData(bbLower.map(d => ({ time: d.time as any, value: d.value })))
    }

    chart.timeScale().fitContent()

    // Resize observer
    const ro = new ResizeObserver(() => { chart.applyOptions({ width: el.clientWidth }) })
    ro.observe(el)

    return () => { ro.disconnect(); chart.remove() }
  }, [data, height, ema20, ema50, bbUpper, bbLower])

  if (data.length === 0) return <ChartSkeleton height={height} />

  return <div ref={containerRef} style={{ width: '100%', height }} />
})

export default CandlestickChart
