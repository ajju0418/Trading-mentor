/**
 * IndicatorOverlay.tsx — RSI + MACD sub-chart panels
 */
import React, { useEffect, useRef } from 'react'
import { createChart, ColorType, LineSeries, HistogramSeries } from 'lightweight-charts'

interface SubChartData { time: number; value: number }
interface HistData     { time: number; value: number; color?: string }

interface IndicatorOverlayProps {
  rsiData?:    SubChartData[]
  macdLine?:   SubChartData[]
  signalLine?: SubChartData[]
  histData?:   HistData[]
  height?:     number
  type:        'RSI' | 'MACD'
}

export default function IndicatorOverlay({ rsiData, macdLine, signalLine, histData, height = 110, type }: IndicatorOverlayProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    const el = ref.current
    const chart = createChart(el, {
      width:  el.clientWidth,
      height,
      layout:  { background: { type: ColorType.Solid, color: 'transparent' }, textColor: '#64748b' },
      grid:    { vertLines: { color: 'rgba(255,255,255,0.03)' }, horzLines: { color: 'rgba(255,255,255,0.03)' } },
      rightPriceScale: { borderColor: 'rgba(255,255,255,0.05)', scaleMargins: { top: 0.1, bottom: 0.1 } },
      timeScale:       { borderColor: 'rgba(255,255,255,0.05)', timeVisible: false },
      crosshair: { mode: 1 },
      handleScroll: false, handleScale: false,
    })

    if (type === 'RSI' && rsiData?.length) {
      const rsi = chart.addSeries(LineSeries, { color: '#f59e0b', lineWidth: 1, priceLineVisible: false })
      rsi.setData(rsiData.map(d => ({ time: d.time as any, value: d.value })))
      // Overbought/oversold lines via price lines
      rsi.createPriceLine({ price: 70, color: 'rgba(255,61,87,0.4)',  lineWidth: 1, lineStyle: 2, axisLabelVisible: false, title: 'OB' })
      rsi.createPriceLine({ price: 30, color: 'rgba(0,230,118,0.4)',  lineWidth: 1, lineStyle: 2, axisLabelVisible: false, title: 'OS' })
      rsi.createPriceLine({ price: 50, color: 'rgba(255,255,255,0.1)', lineWidth: 1, lineStyle: 3, axisLabelVisible: false, title: '' })
    }

    if (type === 'MACD') {
      if (histData?.length) {
        const hist = chart.addSeries(HistogramSeries, { priceLineVisible: false })
        hist.setData(histData.map(d => ({ time: d.time as any, value: d.value, color: d.value >= 0 ? 'rgba(0,230,118,0.6)' : 'rgba(255,61,87,0.6)' })))
      }
      if (macdLine?.length) {
        const macd = chart.addSeries(LineSeries, { color: '#3d82f6', lineWidth: 1, priceLineVisible: false })
        macd.setData(macdLine.map(d => ({ time: d.time as any, value: d.value })))
      }
      if (signalLine?.length) {
        const sig = chart.addSeries(LineSeries, { color: '#f59e0b', lineWidth: 1, priceLineVisible: false })
        sig.setData(signalLine.map(d => ({ time: d.time as any, value: d.value })))
      }
    }

    chart.timeScale().fitContent()
    const ro = new ResizeObserver(() => chart.applyOptions({ width: el.clientWidth }))
    ro.observe(el)
    return () => { ro.disconnect(); chart.remove() }
  }, [rsiData, macdLine, signalLine, histData, type, height])

  return (
    <div>
      <div style={{ padding: '6px 12px', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>
        {type} {type === 'RSI' ? '(14)' : '(12,26,9)'}
      </div>
      <div ref={ref} style={{ width: '100%', height }} />
    </div>
  )
}
