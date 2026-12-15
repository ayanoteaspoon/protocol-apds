import * as React from 'react'
import { ToastViewport, type ToastItem } from './toast'

export interface ToastState { toasts: ToastItem[] }
export interface ToastActions {
  push: (item: Omit<ToastItem, 'id'>, options?: { duration?: number }) => string
  dismiss: (id: string) => void
  pause: () => void
  resume: () => void
}
export interface ToastContextValue { state: ToastState; actions: ToastActions }
const Context = React.createContext<ToastContextValue | null>(null)
export function ToastProvider({ state, actions, children }: ToastContextValue & { children: React.ReactNode }) {
  return <Context.Provider value={{ state, actions }}>{children}</Context.Provider>
}
export function useToast() {
  const context = React.useContext(Context)
  if (!context) throw new Error('useToast requires ToastProvider')
  return context
}
/** Local backend; action toasts persist by default. Timers are owned and cleaned up here. */
export function useLocalToast({ duration = 5000, limit = 5 }: { duration?: number; limit?: number } = {}): ToastContextValue {
  const [toasts, setToasts] = React.useState<ToastItem[]>([])
  const sequence = React.useRef(0)
  const timers = React.useRef(new Map<string, { remaining: number; started: number; timer?: ReturnType<typeof setTimeout> }>())
  const paused = React.useRef(false)
  const actions = React.useMemo<ToastActions>(() => {
    const dismiss = (id: string) => {
      clearTimeout(timers.current.get(id)?.timer)
      timers.current.delete(id)
      setToasts(items => items.filter(item => item.id !== id))
    }
    const schedule = (id: string, entry: { remaining: number; started: number; timer?: ReturnType<typeof setTimeout> }) => {
      entry.started = Date.now()
      entry.timer = setTimeout(() => dismiss(id), entry.remaining)
    }
    return {
      dismiss,
      push: (item, options) => {
        const id = `toast-${++sequence.current}`
        setToasts(items => [...items, { ...item, id }].slice(-Math.max(1, limit)))
        const remaining = options?.duration ?? (item.actionLabel ? 0 : duration)
        if (remaining > 0) {
          const entry = { remaining, started: Date.now() }
          timers.current.set(id, entry)
          if (!paused.current) schedule(id, entry)
        }
        return id
      },
      pause: () => {
        if (paused.current) return
        paused.current = true
        for (const entry of timers.current.values()) {
          clearTimeout(entry.timer)
          entry.remaining = Math.max(0, entry.remaining - (Date.now() - entry.started))
        }
      },
      resume: () => {
        if (!paused.current) return
        paused.current = false
        for (const [id, entry] of timers.current) schedule(id, entry)
      },
    }
  }, [duration, limit])
  React.useEffect(() => {
    const ids = new Set(toasts.map(item => item.id))
    for (const [id, entry] of timers.current) if (!ids.has(id)) { clearTimeout(entry.timer); timers.current.delete(id) }
  }, [toasts])
  React.useEffect(() => {
    const active = timers.current
    return () => { for (const entry of active.values()) clearTimeout(entry.timer); active.clear() }
  }, [])
  return { state: { toasts }, actions }
}
export function ToastRegion() {
  const { state, actions } = useToast()
  const hovering = React.useRef(false)
  const focused = React.useRef(false)
  return <ToastViewport toasts={state.toasts} onDismiss={actions.dismiss}
    onPointerEnter={() => { hovering.current = true; actions.pause() }}
    onPointerLeave={() => { hovering.current = false; if (!focused.current) actions.resume() }}
    onFocus={() => { focused.current = true; actions.pause() }}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) { focused.current = false; if (!hovering.current) actions.resume() } }}
  />
}
