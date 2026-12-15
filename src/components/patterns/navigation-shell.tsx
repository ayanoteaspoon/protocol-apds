import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cn } from '@/lib/utils'

const BottomInsetContext = React.createContext<((height: number) => void) | null>(null)
/** A column shell for top navigation and optional mobile bottom navigation. No rail state required. */
export function NavigationFrame({ className, style, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  const [bottomInset, setBottomInset] = React.useState(0)
  return <BottomInsetContext.Provider value={setBottomInset}>
    <div className={cn('apds-navigation-frame', className)} style={{ '--apds-bottom-nav-inset': `${bottomInset}px`, ...style } as React.CSSProperties} {...props} />
  </BottomInsetContext.Provider>
}
export function TopNav({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  return <header className={cn('apds-top-nav', className)} {...props} />
}
export function ShellContent({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  return <main className={cn('apds-shell-content', className)} {...props} />
}
export function ShellNavigation({ className, ...props }: React.ComponentPropsWithoutRef<'nav'>) {
  return <nav className={cn('apds-shell-navigation', className)} {...props} />
}
export function BottomBar({ className, ...props }: React.ComponentPropsWithoutRef<'nav'>) {
  const setInset = React.useContext(BottomInsetContext)
  const ref = React.useRef<HTMLElement>(null)
  React.useLayoutEffect(() => {
    const node = ref.current
    if (!node || !setInset) return
    const measure = () => setInset(node.getBoundingClientRect().height)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => { observer.disconnect(); setInset(0) }
  }, [setInset])
  return <nav ref={ref} className={cn('apds-bottom-bar', className)} {...props} />
}
export interface NavItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
  /** Applies current-page semantics and the tokenized active appearance. */
  active?: boolean
}
export const NavItem = React.forwardRef<HTMLButtonElement, NavItemProps>(function NavItem({ asChild, active, className, type = 'button', ...props }, ref) {
  const Comp = asChild ? Slot : 'button'
  return <Comp ref={ref} {...(!asChild && { type })} aria-current={active ? 'page' : undefined} className={cn('apds-nav-item', className)} {...props} />
})
