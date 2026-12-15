import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cn } from '@/lib/utils'

export type Space = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type Responsive<T> = T | { base: T; sm?: T; lg?: T }
const spaces: Record<Space, string> = { none: '0px', xs: 'var(--space-xs)', sm: 'var(--space-sm)', md: 'var(--space-md)', lg: 'var(--space-lg)', xl: 'var(--space-xl)' }

function responsiveStyle<T extends string | number>(name: string, value: Responsive<T>, resolve: (v: T) => string): React.CSSProperties {
  const points = typeof value === 'object' ? value : { base: value }
  return Object.fromEntries(Object.entries(points).map(([point, v]) => [`--${name}-${point}`, resolve(v as T)]))
}

export interface LayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  asChild?: boolean
  gap?: Responsive<Space>
  align?: 'start' | 'center' | 'end' | 'stretch'
  justify?: 'start' | 'center' | 'end' | 'between'
}
function layout(kind: 'apds-stack' | 'apds-inline') {
  return React.forwardRef<HTMLDivElement, LayoutProps>(function Layout({ asChild, gap = 'md', align, justify = 'start', className, style, ...props }, ref) {
    const Comp = asChild ? Slot : 'div'
    return <Comp ref={ref} data-align={align ?? (kind === 'apds-inline' ? 'center' : 'stretch')} data-justify={justify} className={cn('apds-layout', kind, className)} style={{ ...responsiveStyle('gap', gap, v => spaces[v]), ...style }} {...props} />
  })
}
export const Stack = layout('apds-stack')
export const Inline = layout('apds-inline')

export interface GridProps extends Omit<LayoutProps, 'justify'> {
  columns?: Responsive<1 | 2 | 3 | 4 | 6>
}
export const Grid = React.forwardRef<HTMLDivElement, GridProps>(function Grid({ asChild, columns = 1, gap = 'md', align = 'stretch', className, style, ...props }, ref) {
  const Comp = asChild ? Slot : 'div'
  return <Comp ref={ref} data-align={align} className={cn('apds-layout apds-grid', className)} style={{ ...responsiveStyle('gap', gap, v => spaces[v]), ...responsiveStyle('columns', columns, v => String(v)), ...style }} {...props} />
})

export type ContentWidth = 'sm' | 'md' | 'lg' | 'full'
export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> { asChild?: boolean; size?: ContentWidth }
export const Container = React.forwardRef<HTMLDivElement, ContainerProps>(function Container({ asChild, size = 'lg', className, ...props }, ref) {
  const Comp = asChild ? Slot : 'div'
  return <Comp ref={ref} data-size={size} className={cn('apds-container', className)} {...props} />
})
