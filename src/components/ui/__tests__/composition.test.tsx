import * as React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ChoiceCard } from '../choice-card'
import { Grid, Stack } from '../layout'
import { Heading, Prose, Text } from '../typography'
import { ActionTile } from '../action-tile'

function Choices({ type = 'single' }: { type?: 'single' | 'multiple' }) {
  const [single, setSingle] = React.useState('alpha')
  const [multiple, setMultiple] = React.useState<string[]>([])
  const state = type === 'single' ? { type, value: single, onValueChange: setSingle } : { type, value: multiple, onValueChange: setMultiple }
  return <ChoiceCard.Root {...state} aria-label="Delivery">
    <ChoiceCard.Item value="alpha"><ChoiceCard.Leading>A</ChoiceCard.Leading><ChoiceCard.Content><ChoiceCard.Label>Standard</ChoiceCard.Label><ChoiceCard.Description>A long description that wraps across narrow screens.</ChoiceCard.Description></ChoiceCard.Content></ChoiceCard.Item>
    <ChoiceCard.Item value="blocked" disabled><ChoiceCard.Label>Unavailable</ChoiceCard.Label></ChoiceCard.Item>
    <ChoiceCard.Item value="beta" tone="success"><ChoiceCard.Label>Express</ChoiceCard.Label></ChoiceCard.Item>
  </ChoiceCard.Root>
}
describe('composition', () => {
  it('preserves semantic elements and responsive tokens without leaking variant props', () => {
    render(<Stack asChild gap={{ base: 'sm', lg: 'lg' }}><section aria-label="Details"><Heading level={1}>Title</Heading><Text tone="muted">Body</Text><Grid columns={{ base: 1, sm: 2 }}><Prose><p>Rich text</p></Prose></Grid></section></Stack>)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Title')
    expect(screen.getByRole('region').style.getPropertyValue('--gap-base')).toBe('var(--space-sm)')
    expect(screen.getByRole('region').style.getPropertyValue('--gap-lg')).toBe('var(--space-lg)')
    expect(screen.getByText('Body').tagName).toBe('P')
  })
  it('selects single cards with keyboard, skips disabled, and associates descriptions', async () => {
    const user = userEvent.setup()
    render(<Choices />)
    const standard = screen.getByRole('radio', { name: 'Standard' })
    expect(standard).toHaveAccessibleDescription('A long description that wraps across narrow screens.')
    await user.tab()
    expect(standard).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    await waitFor(() => expect(screen.getByRole('radio', { name: 'Express' })).toBeChecked())
    expect(screen.getByRole('radio', { name: 'Express' })).toHaveFocus()
    expect(screen.getByRole('radio', { name: 'Express' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Unavailable' })).toBeDisabled()
  })
  it('toggles multiple controlled checkboxes independently via Space', async () => {
    const user = userEvent.setup()
    render(<Choices type="multiple" />)
    await user.tab()
    await user.keyboard(' ')
    await user.tab()
    await user.keyboard(' ')
    expect(screen.getByRole('checkbox', { name: 'Standard' })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Express' })).toBeChecked()
    await user.click(screen.getByRole('checkbox', { name: 'Standard' }))
    expect(screen.getByRole('checkbox', { name: 'Standard' })).not.toBeChecked()
  })
  it('reports selection once and waits for the caller to update controlled state', async () => {
    const change = vi.fn()
    render(<ChoiceCard.Root type="single" value="a" onValueChange={change} aria-label="Controlled">
      <ChoiceCard.Item value="a"><ChoiceCard.Label>Alpha</ChoiceCard.Label></ChoiceCard.Item>
      <ChoiceCard.Item value="b"><ChoiceCard.Label>Beta</ChoiceCard.Label></ChoiceCard.Item>
    </ChoiceCard.Root>)
    await userEvent.click(screen.getByRole('radio', { name: 'Beta' }))
    expect(change).toHaveBeenCalledExactlyOnceWith('b')
    expect(screen.getByRole('radio', { name: 'Alpha' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Beta' })).not.toBeChecked()
  })
  it('disables the whole group and does not mutate externally controlled state', async () => {
    const change = vi.fn()
    render(<ChoiceCard.Root type="single" value="a" onValueChange={change} disabled aria-label="Plan"><ChoiceCard.Item value="a"><ChoiceCard.Label>Plan A</ChoiceCard.Label></ChoiceCard.Item></ChoiceCard.Root>)
    await userEvent.click(screen.getByRole('radio'))
    expect(change).not.toHaveBeenCalled()
  })
  it('composes action links and keyboard buttons without nested interactive elements', async () => {
    const action = vi.fn()
    render(<><ActionTile.Root onClick={action}><ActionTile.Label>Continue</ActionTile.Label></ActionTile.Root><ActionTile.Root asChild><a href="#destination"><ActionTile.Label>Read</ActionTile.Label></a></ActionTile.Root></>)
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    expect(action).toHaveBeenCalledOnce()
    expect(screen.getByRole('link')).toHaveAttribute('href', '#destination')
  })
})
