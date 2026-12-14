import * as React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ToggleGroup } from '@/components/ui/toggle-group'

function SingleHarness({
  initial = 'pro',
  deselectable,
  disabled,
  onChange,
}: {
  initial?: string | null
  deselectable?: boolean
  disabled?: boolean
  onChange?: (next: string | null) => void
}) {
  const [value, setValue] = React.useState<string | null>(initial)
  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      deselectable={deselectable}
      disabled={disabled}
      aria-label="Tier"
      onValueChange={(next) => {
        setValue(next)
        onChange?.(next)
      }}
    >
      <ToggleGroup.Item value="flash" icon="bolt">Flash</ToggleGroup.Item>
      <ToggleGroup.Item value="pro" icon="auto_awesome">Pro</ToggleGroup.Item>
      <ToggleGroup.Item value="legacy" disabled>Legacy</ToggleGroup.Item>
      <ToggleGroup.Item value="ultra" icon="psychology">Ultra</ToggleGroup.Item>
    </ToggleGroup.Root>
  )
}

function MultiHarness({
  initial = ['streaming'],
  disabled,
  onChange,
}: {
  initial?: string[]
  disabled?: boolean
  onChange?: (next: string[]) => void
}) {
  const [value, setValue] = React.useState<string[]>(initial)
  return (
    <ToggleGroup.Root
      type="multiple"
      value={value}
      disabled={disabled}
      aria-label="Capabilities"
      onValueChange={(next) => {
        setValue(next)
        onChange?.(next)
      }}
    >
      <ToggleGroup.Item value="streaming" icon="bolt">Streaming</ToggleGroup.Item>
      <ToggleGroup.Item value="grounding" icon="search">Grounding</ToggleGroup.Item>
      <ToggleGroup.Item value="legacy" disabled>Legacy</ToggleGroup.Item>
      <ToggleGroup.Item value="code" icon="code">Code Exec</ToggleGroup.Item>
    </ToggleGroup.Root>
  )
}

describe('ToggleGroup', () => {
  describe('single-select mode', () => {
    it('uses radiogroup/radio semantics and selects items on click', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()
      render(<SingleHarness initial="pro" onChange={onChange} />)

      expect(screen.getByRole('radiogroup', { name: 'Tier' })).toBeInTheDocument()

      const flash = screen.getByRole('radio', { name: 'Flash' })
      const pro = screen.getByRole('radio', { name: 'Pro' })
      const ultra = screen.getByRole('radio', { name: 'Ultra' })

      expect(pro).toHaveAttribute('aria-checked', 'true')
      expect(pro).toHaveAttribute('data-state', 'on')
      expect(pro).not.toHaveAttribute('aria-pressed')
      expect(pro).toHaveAttribute('tabindex', '0')
      expect(flash).toHaveAttribute('aria-checked', 'false')
      expect(flash).toHaveAttribute('tabindex', '-1')

      // Clicking already-selected item does nothing when deselectable is false.
      await user.click(pro)
      expect(onChange).not.toHaveBeenCalled()
      expect(pro).toHaveAttribute('aria-checked', 'true')

      // Clicking another item switches selection.
      await user.click(ultra)
      expect(onChange).toHaveBeenCalledWith('ultra')
      expect(ultra).toHaveAttribute('aria-checked', 'true')
      expect(ultra).toHaveAttribute('tabindex', '0')
      expect(pro).toHaveAttribute('aria-checked', 'false')
      expect(pro).toHaveAttribute('tabindex', '-1')
    })

    it('clears selection back to null when deselectable is true', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()
      render(<SingleHarness initial={null} deselectable onChange={onChange} />)

      const flash = screen.getByRole('radio', { name: 'Flash' })
      const pro = screen.getByRole('radio', { name: 'Pro' })

      // When nothing is selected, first enabled item holds tabIndex=0.
      expect(flash).toHaveAttribute('tabindex', '0')
      expect(pro).toHaveAttribute('tabindex', '-1')

      await user.click(pro)
      expect(onChange).toHaveBeenLastCalledWith('pro')
      expect(pro).toHaveAttribute('aria-checked', 'true')

      await user.click(pro)
      expect(onChange).toHaveBeenLastCalledWith(null)
      expect(pro).toHaveAttribute('aria-checked', 'false')
      expect(pro).toHaveAttribute('data-state', 'off')
      // Tab stop stays on the focused item after deselecting.
      expect(pro).toHaveAttribute('tabindex', '0')
    })

    it('supports ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Home, and End navigation skipping disabled items', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()
      render(<SingleHarness initial="pro" onChange={onChange} />)

      const flash = screen.getByRole('radio', { name: 'Flash' })
      const pro = screen.getByRole('radio', { name: 'Pro' })
      const legacy = screen.getByRole('radio', { name: 'Legacy' })
      const ultra = screen.getByRole('radio', { name: 'Ultra' })

      expect(legacy).toBeDisabled()

      pro.focus()
      // ArrowRight skips disabled "Legacy" and lands on "Ultra".
      await user.keyboard('{ArrowRight}')
      expect(ultra).toHaveFocus()
      expect(ultra).toHaveAttribute('aria-checked', 'true')
      expect(onChange).toHaveBeenLastCalledWith('ultra')

      // ArrowDown wraps around from last ("Ultra") to first ("Flash").
      await user.keyboard('{ArrowDown}')
      expect(flash).toHaveFocus()
      expect(flash).toHaveAttribute('aria-checked', 'true')
      expect(onChange).toHaveBeenLastCalledWith('flash')

      // ArrowLeft wraps around from first ("Flash") to last ("Ultra").
      await user.keyboard('{ArrowLeft}')
      expect(ultra).toHaveFocus()
      expect(ultra).toHaveAttribute('aria-checked', 'true')

      // ArrowUp skips disabled "Legacy" going backward to "Pro".
      await user.keyboard('{ArrowUp}')
      expect(pro).toHaveFocus()
      expect(pro).toHaveAttribute('aria-checked', 'true')

      // End jumps to last enabled; Home jumps to first enabled.
      await user.keyboard('{End}')
      expect(ultra).toHaveFocus()
      expect(ultra).toHaveAttribute('aria-checked', 'true')

      await user.keyboard('{Home}')
      expect(flash).toHaveFocus()
      expect(flash).toHaveAttribute('aria-checked', 'true')
    })
  })

  describe('multi-select mode', () => {
    it('uses group/button aria-pressed semantics and toggles multiple items independently', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()
      render(<MultiHarness initial={['streaming']} onChange={onChange} />)

      expect(screen.getByRole('group', { name: 'Capabilities' })).toBeInTheDocument()

      const streaming = screen.getByRole('button', { name: 'Streaming' })
      const grounding = screen.getByRole('button', { name: 'Grounding' })
      const code = screen.getByRole('button', { name: 'Code Exec' })

      expect(streaming).toHaveAttribute('aria-pressed', 'true')
      expect(streaming).not.toHaveAttribute('aria-checked')
      expect(grounding).toHaveAttribute('aria-pressed', 'false')

      await user.click(grounding)
      expect(onChange).toHaveBeenLastCalledWith(['streaming', 'grounding'])
      expect(streaming).toHaveAttribute('aria-pressed', 'true')
      expect(grounding).toHaveAttribute('aria-pressed', 'true')

      await user.click(code)
      expect(onChange).toHaveBeenLastCalledWith(['streaming', 'grounding', 'code'])

      await user.click(streaming)
      expect(onChange).toHaveBeenLastCalledWith(['grounding', 'code'])
      expect(streaming).toHaveAttribute('aria-pressed', 'false')
    })

    it('moves focus with arrow keys without toggling selection, and toggles with Space/Enter', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()
      render(<MultiHarness initial={['streaming']} onChange={onChange} />)

      const streaming = screen.getByRole('button', { name: 'Streaming' })
      const grounding = screen.getByRole('button', { name: 'Grounding' })
      const code = screen.getByRole('button', { name: 'Code Exec' })

      streaming.focus()
      await user.keyboard('{ArrowRight}')
      expect(grounding).toHaveFocus()
      expect(onChange).not.toHaveBeenCalled()

      // ArrowDown skips disabled "Legacy" -> lands on "Code Exec".
      await user.keyboard('{ArrowDown}')
      expect(code).toHaveFocus()
      expect(onChange).not.toHaveBeenCalled()

      // Space toggles the focused item.
      await user.keyboard(' ')
      expect(onChange).toHaveBeenLastCalledWith(['streaming', 'code'])
      expect(code).toHaveAttribute('aria-pressed', 'true')

      // ArrowLeft skips disabled "Legacy" back to "Grounding".
      await user.keyboard('{ArrowLeft}')
      expect(grounding).toHaveFocus()

      // Enter toggles "Grounding".
      await user.keyboard('{Enter}')
      expect(onChange).toHaveBeenLastCalledWith(['streaming', 'code', 'grounding'])

      // ArrowUp moves to "Streaming".
      await user.keyboard('{ArrowUp}')
      expect(streaming).toHaveFocus()
    })
  })

  describe('disabled states, layout override, and composition guards', () => {
    it('ignores clicks on disabled items and skips a disabled first item for the initial tab stop', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()
      render(
        <ToggleGroup.Root type="single" value={null} onValueChange={onChange} aria-label="Filters">
          <ToggleGroup.Item value="a" disabled>Disabled A</ToggleGroup.Item>
          <ToggleGroup.Item value="b">Enabled B</ToggleGroup.Item>
          <ToggleGroup.Item value="c">Enabled C</ToggleGroup.Item>
        </ToggleGroup.Root>
      )

      const a = screen.getByRole('radio', { name: 'Disabled A' })
      const b = screen.getByRole('radio', { name: 'Enabled B' })
      const c = screen.getByRole('radio', { name: 'Enabled C' })

      expect(a).toBeDisabled()
      expect(a).toHaveAttribute('tabindex', '-1')
      expect(b).toHaveAttribute('tabindex', '0')
      expect(c).toHaveAttribute('tabindex', '-1')

      await user.click(a)
      expect(onChange).not.toHaveBeenCalled()
    })

    it('disables all items when root disabled is set', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()
      render(<MultiHarness initial={['streaming']} disabled onChange={onChange} />)

      const group = screen.getByRole('group', { name: 'Capabilities' })
      expect(group).toHaveAttribute('aria-disabled', 'true')

      for (const btn of screen.getAllByRole('button')) {
        expect(btn).toBeDisabled()
      }

      await user.click(screen.getByRole('button', { name: 'Grounding' }))
      expect(onChange).not.toHaveBeenCalled()
    })

    it('defaults to flex-wrap layout and allows grid className override', () => {
      const { rerender } = render(
        <ToggleGroup.Root type="single" value="a" onValueChange={() => {}} aria-label="Layout">
          <ToggleGroup.Item value="a">A</ToggleGroup.Item>
        </ToggleGroup.Root>
      )

      const group = screen.getByRole('radiogroup', { name: 'Layout' })
      expect(group.className).toContain('flex')
      expect(group.className).toContain('flex-wrap')
      expect(group.className).toContain('gap-1.5')

      rerender(
        <ToggleGroup.Root
          type="single"
          value="a"
          onValueChange={() => {}}
          aria-label="Layout"
          className="grid grid-cols-2 sm:grid-cols-3"
        >
          <ToggleGroup.Item value="a">A</ToggleGroup.Item>
        </ToggleGroup.Root>
      )

      expect(group.className).toContain('grid')
      expect(group.className).toContain('grid-cols-2')
      expect(group.className).not.toMatch(/(?:^|\s)flex(?:\s|$)/)
    })

    it('throws when ToggleGroup.Item is rendered outside ToggleGroup.Root', () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
      expect(() => render(<ToggleGroup.Item value="orphan">Orphan</ToggleGroup.Item>)).toThrow(
        /ToggleGroup\.Root/
      )
      spy.mockRestore()
    })
  })
})
