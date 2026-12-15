import * as React from 'react'
import * as Radio from '@radix-ui/react-radio-group'
import * as Checkbox from '@radix-ui/react-checkbox'
import { cn } from '@/lib/utils'

type RootBase = Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'dir'> & { disabled?: boolean; dir?: 'ltr' | 'rtl' }
export type ChoiceCardRootProps = RootBase & (
  | { type: 'single'; value: string; onValueChange: (value: string) => void }
  | { type: 'multiple'; value: string[]; onValueChange: (value: string[]) => void }
)
const GroupContext = React.createContext<ChoiceCardRootProps | null>(null)
const ItemContext = React.createContext<{ labelId: string; descriptionId: string; setDescription: (present: boolean) => void } | null>(null)

function ChoiceCardRoot({ children, className, ...props }: ChoiceCardRootProps) {
  const { type, value, onValueChange, disabled, ...rest } = props
  const classes = cn('apds-choice-group', className)
  return <GroupContext.Provider value={props}>
    {type === 'single'
      ? <Radio.Root {...rest} value={value} onValueChange={onValueChange} disabled={disabled} className={classes}>{children}</Radio.Root>
      : <div {...rest} role="group" aria-disabled={disabled || undefined} className={classes}>{children}</div>}
  </GroupContext.Provider>
}

export interface ChoiceCardItemProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'onChange'> {
  value: string
  tone?: 'default' | 'success' | 'danger' | 'muted'
}
const ChoiceCardItem = React.forwardRef<HTMLButtonElement, ChoiceCardItemProps>(function ChoiceCardItem({ value, tone = 'default', disabled, className, children, ...props }, ref) {
  const group = React.useContext(GroupContext)
  if (!group) throw new Error('ChoiceCard.Item requires ChoiceCard.Root')
  const id = React.useId()
  const [hasDescription, setDescription] = React.useState(false)
  const meta = React.useMemo(() => ({ labelId: `${id}-label`, descriptionId: `${id}-description`, setDescription }), [id])
  const common = {
    ...props, ref, disabled: group.disabled || disabled, 'data-tone': tone,
    'aria-labelledby': props['aria-labelledby'] ?? (props['aria-label'] ? undefined : meta.labelId),
    'aria-describedby': props['aria-describedby'] ?? (hasDescription ? meta.descriptionId : undefined),
    className: cn('apds-tile apds-choice', className),
  }
  return <ItemContext.Provider value={meta}>
    {group.type === 'single'
      ? <Radio.Item {...common} value={value} onFocus={event => {
        props.onFocus?.(event)
        if (event.defaultPrevented) return
        // Selection follows focus moving inside this group. Radix owns roving focus;
        // this also handles a quick arrow keyup before its deferred focus runs.
        const previous = event.relatedTarget
        if (group.type === 'single' && previous instanceof HTMLElement &&
          previous.closest('[role="radiogroup"]') === event.currentTarget.closest('[role="radiogroup"]') && group.value !== value) {
          group.onValueChange(value)
          event.preventDefault()
        }
      }}>{children}</Radio.Item>
      : <Checkbox.Root {...common} checked={group.value.includes(value)} onCheckedChange={checked => group.onValueChange(checked ? [...group.value, value] : group.value.filter(item => item !== value))}>{children}</Checkbox.Root>}
  </ItemContext.Provider>
})
function useItem() {
  const item = React.useContext(ItemContext)
  if (!item) throw new Error('ChoiceCard label and description require ChoiceCard.Item')
  return item
}
function ChoiceCardLabel(props: React.HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} id={useItem().labelId} className={cn('apds-tile-label', props.className)} />
}
function ChoiceCardDescription(props: React.HTMLAttributes<HTMLSpanElement>) {
  const { descriptionId, setDescription } = useItem()
  React.useLayoutEffect(() => { setDescription(true); return () => setDescription(false) }, [setDescription])
  return <span {...props} id={descriptionId} className={cn('apds-tile-description', props.className)} />
}
export function TileContent(props: React.HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} className={cn('apds-tile-content', props.className)} />
}
export function TileLeading(props: React.HTMLAttributes<HTMLSpanElement>) {
  return <span aria-hidden="true" {...props} className={cn('apds-tile-leading', props.className)} />
}
export const ChoiceCard = { Root: ChoiceCardRoot, Item: ChoiceCardItem, Label: ChoiceCardLabel, Description: ChoiceCardDescription, Content: TileContent, Leading: TileLeading }
