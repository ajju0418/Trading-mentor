import React, { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AnimatePresence } from 'framer-motion'
import AppShell from './components/ui/AppShell'
import PageLoader from './components/ui/PageLoader'
import ProtectedRoute from './components/ui/ProtectedRoute'

// Lazy-loaded pages for code splitting
const Dashboard  = lazy(() => import('./pages/Dashboard'))
const Analyze    = lazy(() => import('./pages/Analyze'))
const Simulator  = lazy(() => import('./pages/Simulator'))
const Backtest   = lazy(() => import('./pages/Backtest'))
const Learn      = lazy(() => import('./pages/Learn'))
const Settings   = lazy(() => import('./pages/Settings'))
const Login      = lazy(() => import('./pages/Login'))
const Signup     = lazy(() => import('./pages/Signup'))

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#0c1220',
            color: '#f1f5f9',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '10px',
            fontSize: '13px',
            fontFamily: 'Inter, sans-serif',
          },
          success: { iconTheme: { primary: '#00e676', secondary: '#04060f' } },
          error:   { iconTheme: { primary: '#ff3d57', secondary: '#04060f' } },
        }}
      />
      <Suspense fallback={<PageLoader />}>
        <AnimatePresence mode="wait">
          <Routes>
            {/* Public auth pages — no AppShell */}
            <Route path="/login"  element={<Login  />} />
            <Route path="/signup" element={<Signup />} />

            {/* Protected app routes — wrapped in AppShell */}
            <Route path="/*" element={
              <AppShell>
                <Routes>
                  <Route path="/"          element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/analyze"   element={<Analyze />} />
                  <Route path="/simulate"  element={<ProtectedRoute><Simulator /></ProtectedRoute>} />
                  <Route path="/backtest"  element={<Backtest />} />
                  <Route path="/learn"     element={<Learn />} />
                  <Route path="/settings"  element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                </Routes>
              </AppShell>
            } />
          </Routes>
        </AnimatePresence>
      </Suspense>
    </BrowserRouter>
  )
}
