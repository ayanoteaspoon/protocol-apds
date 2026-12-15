import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cn } from '@/lib/utils'

export type TextTone = 'default' | 'muted' | 'success' | 'danger'
export interface TextProps extends React.HTMLAttributes<HTMLParagraphElement> {
  asChild?: boolean
  size?: 'sm' | 'md' | 'lg' | 'label'
  tone?: TextTone
}
export const Text = React.forwardRef<HTMLParagraphElement, TextProps>(function Text({ asChild, size = 'md', tone = 'default', className, ...props }, ref) {
  const Comp = asChild ? Slot : 'p'
  return <Comp ref={ref} data-size={size} data-tone={tone} className={cn('apds-text', className)} {...props} />
})
export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  level?: 1 | 2 | 3 | 4 | 5 | 6
  size?: 'sm' | 'md' | 'lg'
}
export const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(function Heading({ level = 2, size = 'md', className, ...props }, ref) {
  const Comp = `h${level}` as 'h2'
  return <Comp ref={ref} data-size={size} className={cn('apds-heading', className)} {...props} />
})
/** Styles semantic content from any parser; parsing and domain embeds stay with the caller. */
export const Prose = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(function Prose({ className, ...props }, ref) {
  return <div ref={ref} className={cn('apds-prose', className)} {...props} />
})
