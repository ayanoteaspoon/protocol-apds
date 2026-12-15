import * as React from 'react'
import { cn } from '@/lib/utils'

function Section({ className, ...props }: React.HTMLAttributes<HTMLElement>) { return <section className={cn('flex min-w-0 flex-col gap-1.5', className)} {...props} /> }
function Heading({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) { return <h3 className={cn('type-label px-1 text-on-surface-muted', className)} {...props} /> }
function Body({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) { return <div className={cn('flex min-w-0 flex-col gap-1 rounded-2xl bg-surface-dialog-card p-2 ring-1 ring-outline-variant/60', className)} {...props} /> }
function Row({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) { return <div className={cn('flex min-w-0 flex-wrap items-center justify-between gap-2 px-2 py-1', className)} {...props} /> }
export const Settings = { Section, Heading, Body, Row }
