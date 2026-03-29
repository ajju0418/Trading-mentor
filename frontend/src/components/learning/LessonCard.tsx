/**
 * LessonCard.tsx — Learning module card with progress
 */
import React from 'react'
import { motion } from 'framer-motion'
import { BookOpen, Lock, CheckCircle, Clock } from 'lucide-react'

export interface Lesson {
  id:          string
  title:       string
  description: string
  track:       'Beginner' | 'Intermediate' | 'Advanced'
  duration:    string
  completed?:  boolean
  locked?:     boolean
  icon?:       string
}

interface LessonCardProps extends Lesson {
  delay?: number
  onClick?: () => void
}

const TRACK_COLORS = {
  Beginner:     { bg: 'rgba(0,230,118,0.08)',   color: '#00e676',  border: 'rgba(0,230,118,0.2)' },
  Intermediate: { bg: 'rgba(61,130,246,0.08)',  color: '#3d82f6',  border: 'rgba(61,130,246,0.2)' },
  Advanced:     { bg: 'rgba(139,92,246,0.08)',  color: '#8b5cf6',  border: 'rgba(139,92,246,0.2)' },
}

export default function LessonCard({ title, description, track, duration, completed, locked, icon = '📚', delay = 0, onClick }: LessonCardProps) {
  const tc = TRACK_COLORS[track]

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.4, ease: [0.16,1,0.3,1] }}
      whileHover={locked ? {} : { y: -3, boxShadow: '0 12px 40px rgba(0,0,0,0.5)' }}
      onClick={locked ? undefined : onClick}
      style={{
        background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)',
        border: `1px solid ${completed ? 'rgba(0,230,118,0.2)' : 'rgba(255,255,255,0.07)'}`,
        borderRadius: 14, padding: '16px', cursor: locked ? 'not-allowed' : 'pointer',
        opacity: locked ? 0.5 : 1, position: 'relative', overflow: 'hidden',
        display: 'flex', flexDirection: 'column', gap: 10,
      }}
    >
      {/* Glow on completed */}
      {completed && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, transparent, #00e676, transparent)' }} />}

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: 24, lineHeight: 1 }}>{icon}</div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#f1f5f9', lineHeight: 1.3 }}>{title}</div>
            <span style={{ fontSize: 9, fontWeight: 700, padding: '2px 7px', borderRadius: 4, background: tc.bg, color: tc.color, border: `1px solid ${tc.border}`, textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 4, display: 'inline-block' }}>
              {track}
            </span>
          </div>
        </div>
        <div style={{ flexShrink: 0 }}>
          {locked     ? <Lock size={14} color="var(--text-tertiary)" /> :
           completed  ? <CheckCircle size={14} color="var(--signal-buy)" /> :
           <BookOpen size={14} color="var(--text-tertiary)" />}
        </div>
      </div>

      <p style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>{description}</p>

      <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, color: 'var(--text-tertiary)' }}>
        <Clock size={10} />
        {duration}
      </div>
    </motion.div>
  )
}
