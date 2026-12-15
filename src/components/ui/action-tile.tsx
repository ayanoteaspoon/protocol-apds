import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cn } from '@/lib/utils'
import { TileContent, TileLeading } from './choice-card'

export interface ActionTileProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { asChild?: boolean }
const Root = React.forwardRef<HTMLButtonElement, ActionTileProps>(function ActionTile({ asChild, className, type = 'button', ...props }, ref) {
  const Comp = asChild ? Slot : 'button'
  return <Comp ref={ref} {...(!asChild && { type })} className={cn('apds-tile', className)} {...props} />
})
function Label(props: React.HTMLAttributes<HTMLSpanElement>) { return <span {...props} className={cn('apds-tile-label', props.className)} /> }
function Description(props: React.HTMLAttributes<HTMLSpanElement>) { return <span {...props} className={cn('apds-tile-description', props.className)} /> }
export const ActionTile = { Root, Label, Description, Content: TileContent, Leading: TileLeading }
