import * as React from 'react'
import { cn } from '@/lib/utils'
import { Icon } from './icon'

/* -------------------------------------------------------------------------- */
/* ToggleGroup — composable wrapping pill / filter-chip selector               */
/* -------------------------------------------------------------------------- */

export type ToggleGroupSize = 'sm' | 'md'

export interface ToggleGroupState {
  type: 'single' | 'multiple'
  value: string | null | readonly string[]
  selected: ReadonlySet<string>
}

export interface ToggleGroupActions {
  /** Toggle an item's selection according to group mode (`single` or `multiple`). */
  toggle: (value: string) => void
  /** Select an item directly without deselecting it (used by radio arrow navigation). */
  select: (value: string) => void
}

export interface ToggleGroupMeta {
  rootRef: React.RefObject<HTMLDivElement | null>
  size: ToggleGroupSize
  disabled: boolean
  deselectable: boolean
  tabStop: string | null
  setFocusedValue: (value: string) => void
}

export interface ToggleGroupContextValue {
  state: ToggleGroupState
  actions: ToggleGroupActions
  meta: ToggleGroupMeta
}

const ToggleGroupContext = React.createContext<ToggleGroupContextValue | null>(null)

export function useToggleGroup(): ToggleGroupContextValue {
  const ctx = React.useContext(ToggleGroupContext)
  if (!ctx) throw new Error('ToggleGroup parts must be rendered inside <ToggleGroup.Root>.')
  return ctx
}

interface ToggleGroupRootBaseProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  ref?: React.Ref<HTMLDivElement>
  /** Pill height scale matching `Button` (`sm` or `md`). Defaults to `md`. */
  size?: ToggleGroupSize
  /** Disable every item in the group. */
  disabled?: boolean
}

export interface ToggleGroupSingleProps<T extends string = string>
  extends ToggleGroupRootBaseProps {
  type: 'single'
  value: T | null
  onValueChange: (next: T | null) => void
  /** Allow clicking the active item to clear the selection back to `null`. */
  deselectable?: boolean
}

export interface ToggleGroupMultipleProps<T extends string = string>
  extends ToggleGroupRootBaseProps {
  type: 'multiple'
  value: T[]
  onValueChange: (next: T[]) => void
  deselectable?: never
}

export type ToggleGroupRootProps<T extends string = string> =
  | ToggleGroupSingleProps<T>
  | ToggleGroupMultipleProps<T>

function queryEnabledItems(root: HTMLDivElement): HTMLButtonElement[] {
  return Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-toggle-group-item]:not(:disabled)')
  ).filter((el) => el.closest('[data-toggle-group-root]') === root)
}

/**
 * Composable wrapping toggle-pill / filter-chip group.
 *
 * Defaults to a naturally wrapping flex row (`flex flex-wrap gap-1.5`) and can
 * be overridden via `className` (e.g. `grid grid-cols-2 sm:grid-cols-3`).
 */
export function ToggleGroupRoot<T extends string>(props: ToggleGroupSingleProps<T>): React.JSX.Element
export function ToggleGroupRoot<T extends string>(props: ToggleGroupMultipleProps<T>): React.JSX.Element
export function ToggleGroupRoot<T extends string>(props: ToggleGroupRootProps<T>): React.JSX.Element
export function ToggleGroupRoot<T extends string>(props: ToggleGroupRootProps<T>) {
  const {
    type,
    value,
    onValueChange,
    size = 'md',
    disabled = false,
    className,
    children,
    ref: forwardedRef,
    role,
    ...rest
  } = props

  const deselectable = type === 'single' ? Boolean(props.deselectable) : false
  if ('deselectable' in rest) {
    delete (rest as { deselectable?: unknown }).deselectable
  }

  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node
      if (typeof forwardedRef === 'function') forwardedRef(node)
      else if (forwardedRef) forwardedRef.current = node
    },
    [forwardedRef]
  )

  const [focusedValue, setFocusedValue] = React.useState<string | null>(null)
  const [firstEnabled, setFirstEnabled] = React.useState<string | null>(null)
  const [enabledSet, setEnabledSet] = React.useState<ReadonlySet<string>>(() => new Set())

  React.useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const enabled = queryEnabledItems(root)
      .map((el) => el.dataset.value)
      .filter((v): v is string => v !== undefined)

    const nextFirst = enabled[0] ?? null
    setFirstEnabled((prev) => (prev === nextFirst ? prev : nextFirst))
    setEnabledSet((prev) => {
      if (prev.size === enabled.length && enabled.every((v) => prev.has(v))) return prev
      return new Set(enabled)
    })
  })

  const latestRef = React.useRef({
    type,
    value,
    onValueChange,
    deselectable,
    disabled,
  })
  latestRef.current = { type, value, onValueChange, deselectable, disabled }

  const actions = React.useMemo<ToggleGroupActions>(
    () => ({
      toggle: (itemValue: string) => {
        const cur = latestRef.current
        if (cur.disabled) return
        if (cur.type === 'single') {
          const singleVal = cur.value as T | null
          const cb = cur.onValueChange as (next: T | null) => void
          if (singleVal === itemValue) {
            if (cur.deselectable) cb(null)
          } else {
            cb(itemValue as T)
          }
        } else {
          const multiVal = cur.value as T[]
          const cb = cur.onValueChange as (next: T[]) => void
          if (multiVal.includes(itemValue as T)) {
            cb(multiVal.filter((v) => v !== itemValue))
          } else {
            cb([...multiVal, itemValue as T])
          }
        }
      },
      select: (itemValue: string) => {
        const cur = latestRef.current
        if (cur.disabled) return
        if (cur.type === 'single') {
          const singleVal = cur.value as T | null
          const cb = cur.onValueChange as (next: T | null) => void
          if (singleVal !== itemValue) {
            cb(itemValue as T)
          }
        }
      },
    }),
    []
  )

  const selected = React.useMemo<ReadonlySet<string>>(() => {
    if (type === 'single') {
      return value === null ? new Set() : new Set([value])
    }
    return new Set(value)
  }, [type, value])

  const tabStop = React.useMemo<string | null>(() => {
    if (disabled) return null
    if (type === 'single') {
      if (value !== null && enabledSet.has(value)) return value
      if (focusedValue !== null && enabledSet.has(focusedValue)) return focusedValue
      return firstEnabled
    }
    if (focusedValue !== null && enabledSet.has(focusedValue)) return focusedValue
    const firstSelected = value.find((v) => enabledSet.has(v))
    return firstSelected ?? firstEnabled
  }, [disabled, type, value, focusedValue, firstEnabled, enabledSet])

  const state = React.useMemo<ToggleGroupState>(
    () => ({ type, value, selected }),
    [type, value, selected]
  )
  const meta = React.useMemo<ToggleGroupMeta>(
    () => ({ rootRef, size, disabled, deselectable, tabStop, setFocusedValue }),
    [size, disabled, deselectable, tabStop]
  )
  const ctx = React.useMemo<ToggleGroupContextValue>(
    () => ({ state, actions, meta }),
    [state, actions, meta]
  )

  return (
    <ToggleGroupContext.Provider value={ctx}>
      <div
        ref={setRefs}
        data-toggle-group-root=""
        role={role ?? (type === 'single' ? 'radiogroup' : 'group')}
        aria-disabled={disabled || undefined}
        className={cn('flex flex-wrap gap-1.5', className)}
        {...rest}
      >
        {children}
      </div>
    </ToggleGroupContext.Provider>
  )
}
ToggleGroupRoot.displayName = 'ToggleGroup.Root'

const ITEM_SIZES: Record<ToggleGroupSize, string> = {
  sm: 'h-(--btn-sm) px-3 text-xs',
  md: 'h-(--btn-md) px-3.5 text-[13px]',
}

export interface ToggleGroupItemProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
  value: string
  disabled?: boolean
  icon?: string
}

export const ToggleGroupItem = React.forwardRef<HTMLButtonElement, ToggleGroupItemProps>(
  ({ value, disabled = false, icon, className, children, onClick, onKeyDown, onFocus, ...props }, ref) => {
    const { state, actions, meta } = useToggleGroup()
    const isSingle = state.type === 'single'
    const selected = state.selected.has(value)
    const isDisabled = meta.disabled || disabled
    const isTabStop = !isDisabled && meta.tabStop === value

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e)
      if (e.defaultPrevented || isDisabled) return
      actions.toggle(value)
    }

    const handleFocus = (e: React.FocusEvent<HTMLButtonElement>) => {
      onFocus?.(e)
      if (!isDisabled) meta.setFocusedValue(value)
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      onKeyDown?.(e)
      if (e.defaultPrevented || isDisabled) return

      const root = meta.rootRef.current
      if (!root) return

      const isRtl =
        typeof window !== 'undefined' &&
        window.getComputedStyle(root).direction === 'rtl'

      let step: 1 | -1 | 'first' | 'last' | null = null
      if (e.key === 'ArrowRight') step = isRtl ? -1 : 1
      else if (e.key === 'ArrowLeft') step = isRtl ? 1 : -1
      else if (e.key === 'ArrowDown') step = 1
      else if (e.key === 'ArrowUp') step = -1
      else if (e.key === 'Home') step = 'first'
      else if (e.key === 'End') step = 'last'

      if (step === null) return

      const items = queryEnabledItems(root)
      if (items.length === 0) return

      const currentIdx = items.indexOf(e.currentTarget)
      if (currentIdx === -1) return

      e.preventDefault()

      const nextIdx =
        step === 'first'
          ? 0
          : step === 'last'
            ? items.length - 1
            : (currentIdx + step + items.length) % items.length

      const nextEl = items[nextIdx]
      if (!nextEl) return

      nextEl.focus()
      if (isSingle) {
        const nextVal = nextEl.dataset.value
        if (nextVal !== undefined) actions.select(nextVal)
      }
    }

    return (
      <button
        ref={ref}
        type="button"
        data-toggle-group-item=""
        data-value={value}
        data-state={selected ? 'on' : 'off'}
        role={isSingle ? 'radio' : undefined}
        aria-checked={isSingle ? selected : undefined}
        aria-pressed={isSingle ? undefined : selected}
        disabled={isDisabled}
        tabIndex={isTabStop ? 0 : -1}
        onClick={handleClick}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        className={cn(
          'apds-touch-target inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-medium transition-colors duration-100 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-ink disabled:pointer-events-none disabled:opacity-45 disabled:grayscale',
          ITEM_SIZES[meta.size],
          selected
            ? 'bg-primary-container inset-ring inset-ring-primary-container-edge text-on-primary-container hover:bg-primary-container-hover'
            : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface',
          className
        )}
        {...props}
      >
        {icon && <Icon name={icon} size={meta.size === 'sm' ? 14 : 15} filled={selected} />}
        {children}
      </button>
    )
  }
)
ToggleGroupItem.displayName = 'ToggleGroup.Item'

export const ToggleGroup = {
  Root: ToggleGroupRoot,
  Item: ToggleGroupItem,
}
