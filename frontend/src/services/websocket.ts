/**
 * websocket.ts — WebSocket service for live price streaming
 * Connects to backend WS, falls back gracefully if unavailable.
 */

export type WSMessage = {
  symbol: string
  price:  number
  change: number
  changePct: number
  volume: number
  timestamp: number
}

type Listener = (msg: WSMessage) => void

class TradeMentorWS {
  private ws: WebSocket | null = null
  private listeners: Map<string, Set<Listener>> = new Map()
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private url: string
  private connected = false

  constructor(url: string) {
    this.url = url
  }

  connect() {
    try {
      this.ws = new WebSocket(this.url)
      this.ws.onopen    = () => { this.connected = true }
      this.ws.onmessage = (e) => {
        try {
          const msg: WSMessage = JSON.parse(e.data)
          const subs = this.listeners.get(msg.symbol)
          subs?.forEach(fn => fn(msg))
        } catch {}
      }
      this.ws.onclose = () => {
        this.connected = false
        this.reconnectTimer = setTimeout(() => this.connect(), 3000)
      }
      this.ws.onerror = () => { this.ws?.close() }
    } catch {
      // WS not available — mock mode
    }
  }

  subscribe(symbol: string, fn: Listener) {
    if (!this.listeners.has(symbol)) this.listeners.set(symbol, new Set())
    this.listeners.get(symbol)!.add(fn)
    if (this.connected && this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ action: 'subscribe', symbol }))
    }
    return () => this.unsubscribe(symbol, fn)
  }

  unsubscribe(symbol: string, fn: Listener) {
    this.listeners.get(symbol)?.delete(fn)
  }

  disconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer)
    this.ws?.close()
    this.ws = null
  }
}

const WS_URL = (import.meta.env.VITE_WS_URL ?? 'ws://localhost:8000') + '/ws/live'
export const tradeMentorWS = new TradeMentorWS(WS_URL)
