import React from 'react'
import { motion } from 'framer-motion'
import { Zap } from 'lucide-react'

export default function PageLoader() {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      height: '100%', gap: 16,
    }}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
        style={{
          width: 44, height: 44, borderRadius: '50%',
          border: '3px solid rgba(255,255,255,0.07)',
          borderTopColor: '#3d82f6',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        <Zap size={16} color="#3d82f6" />
      </motion.div>
      <p style={{ fontSize: 13, color: 'var(--text-tertiary)', fontWeight: 500 }}>
        Loading…
      </p>
    </div>
  )
}
