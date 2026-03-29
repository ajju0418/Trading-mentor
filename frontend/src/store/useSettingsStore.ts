/**
 * useSettingsStore.ts — App settings (theme, notifications, preferences)
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SettingsState {
  defaultSymbol:    string
  defaultPeriod:    string
  defaultInterval:  string
  showTooltips:     boolean
  soundAlerts:      boolean
  autoRefresh:      boolean
  refreshInterval:  number   // seconds
  currency:         string
  riskLevel:        'conservative' | 'moderate' | 'aggressive'

  update: (patch: Partial<SettingsState>) => void
  reset:  () => void
}

const DEFAULTS: Omit<SettingsState, 'update' | 'reset'> = {
  defaultSymbol:   'AAPL',
  defaultPeriod:   '1Y',
  defaultInterval: '1D',
  showTooltips:    true,
  soundAlerts:     false,
  autoRefresh:     true,
  refreshInterval: 30,
  currency:        'USD',
  riskLevel:       'moderate',
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      update: (patch) => set(state => ({ ...state, ...patch })),
      reset:  ()      => set({ ...DEFAULTS }),
    }),
    { name: 'tm-settings' }
  )
)
