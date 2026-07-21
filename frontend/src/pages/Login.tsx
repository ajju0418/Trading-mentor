/**
 * Login.tsx — Sign-in page
 */
import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LogIn, Mail, Lock, TrendingUp } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as any)?.from?.pathname || '/dashboard'

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (await login(email, password)) navigate(from, { replace: true })
  }

  return (
    <div style={styles.page}>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        style={styles.card}
      >
        <div style={styles.brand}>
          <TrendingUp size={22} color="var(--accent-green, #00e676)" />
          <span>TradeMentor</span>
        </div>
        <h1 style={styles.title}>Welcome back</h1>
        <p style={styles.subtitle}>Log in to track your AI-driven portfolio.</p>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label style={styles.field}>
            <Mail size={14} />
            <input
              type="email" required autoFocus
              placeholder="you@example.com"
              value={email} onChange={e => setEmail(e.target.value)}
              style={styles.input}
            />
          </label>
          <label style={styles.field}>
            <Lock size={14} />
            <input
              type="password" required minLength={6}
              placeholder="Password"
              value={password} onChange={e => setPassword(e.target.value)}
              style={styles.input}
            />
          </label>

          <button type="submit" disabled={loading} style={styles.btn}>
            <LogIn size={14} />
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p style={styles.footer}>
          New here? <Link to="/signup" style={styles.link}>Create an account</Link>
        </p>
      </motion.div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: '100vh', display: 'grid', placeItems: 'center', background: 'radial-gradient(circle at 20% 20%, #10192e, #04060f 70%)', padding: 24 },
  card: { width: 380, maxWidth: '100%', background: 'rgba(12,18,32,0.92)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: 28, boxShadow: '0 20px 60px rgba(0,0,0,0.4)' },
  brand: { display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, color: '#f1f5f9', marginBottom: 20 },
  title: { color: '#f1f5f9', fontSize: 22, fontWeight: 800, margin: '0 0 4px' },
  subtitle: { color: 'var(--text-tertiary, #94a3b8)', fontSize: 13, margin: '0 0 20px' },
  field: { display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#94a3b8' },
  input: { flex: 1, background: 'transparent', border: 'none', outline: 'none', color: '#f1f5f9', fontSize: 13, fontFamily: 'Inter, sans-serif' },
  btn: { marginTop: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '11px 16px', background: 'linear-gradient(135deg, #00e676, #00b0ff)', color: '#04060f', border: 'none', borderRadius: 10, fontWeight: 800, fontSize: 13, cursor: 'pointer' },
  footer: { textAlign: 'center', color: 'var(--text-tertiary, #94a3b8)', fontSize: 12, marginTop: 18 },
  link: { color: '#00e676', textDecoration: 'none', fontWeight: 700 },
}
