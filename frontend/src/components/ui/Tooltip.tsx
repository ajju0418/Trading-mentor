/**
 * Tooltip.tsx — Accessible tooltip wrapper
 */
import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface TooltipProps {
  content: string
  children: React.ReactNode
  placement?: 'top' | 'bottom' | 'left' | 'right'
  delay?: number
}

export default function Tooltip({ content, children, placement = 'top', delay = 400 }: TooltipProps) {
  const [visible, setVisible] = useState(false)
  const [timer,   setTimer]   = useState<ReturnType<typeof setTimeout> | null>(null)

  const show = () => setTimer(setTimeout(() => setVisible(true), delay))
  const hide = () => { if (timer) clearTimeout(timer); setVisible(false) }

  const placementStyle: React.CSSProperties = {
    top:    { bottom: 'calc(100% + 8px)', left: '50%', transform: 'translateX(-50%)' },
    bottom: { top:    'calc(100% + 8px)', left: '50%', transform: 'translateX(-50%)' },
    left:   { right:  'calc(100% + 8px)', top:  '50%', transform: 'translateY(-50%)' },
    right:  { left:   'calc(100% + 8px)', top:  '50%', transform: 'translateY(-50%)' },
  }[placement]

  return (
    <span style={{ position: 'relative', display: 'inline-flex' }}
      onMouseEnter={show} onMouseLeave={hide}>
      {children}
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: placement === 'top' ? 4 : -4 }}
            animate={{ opacity: 1, scale: 1,   y: 0 }}
            exit={{    opacity: 0, scale: 0.9, y: placement === 'top' ? 4 : -4 }}
            transition={{ duration: 0.15 }}
            style={{
              position: 'absolute', zIndex: 9999,
              ...placementStyle,
              background: '#111827',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 6, padding: '5px 10px',
              fontSize: 11, fontWeight: 500,
              color: 'var(--text-secondary)',
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 16px rgba(0,0,0,0.5)',
              pointerEvents: 'none',
            }}
          >
            {content}
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  )
}
