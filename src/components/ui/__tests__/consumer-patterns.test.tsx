import * as React from 'react'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Page } from '@/components/patterns/page'
import { AppShell } from '@/components/patterns/app-shell'
import { Settings } from '@/components/patterns/settings'
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from '../dialog'
import { ConfirmDialog } from '../confirm-dialog'
import { Progress } from '../progress'
import { ToastViewport } from '../toast'
import { ToastProvider, ToastRegion, useLocalToast, useToast } from '../toast-store'
import { ThemeSwitch, DensitySwitch } from '@/components/SettingsDialog'

afterEach(() => { vi.useRealTimers() })
describe('consumer patterns', () => {
  it('exposes the scroll element through a ref without leaking scroll to the DOM', () => {
    const ref = React.createRef<HTMLDivElement>()
    render(<Page.Root><Page.Body ref={ref} scroll inset="responsive"><Page.Center size="md">Contents</Page.Center></Page.Body></Page.Root>)
    expect(ref.current).toHaveClass('min-h-0', 'flex-1', 'overflow-y-auto')
    expect(ref.current).not.toHaveAttribute('scroll')
    expect(screen.getByText('Contents')).toHaveAttribute('data-size', 'md')
  })
  it('forwards determinate and indeterminate progress semantics', () => {
    const { rerender } = render(<Progress value={63} tone="success" aria-label="Transfer" />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '63')
    rerender(<Progress indeterminate aria-label="Transfer" />)
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow')
  })
  it('composes current-page links, navigation landmarks and settings sections', () => {
    render(<AppShell.Frame><AppShell.TopNav>Brand</AppShell.TopNav><AppShell.Content><Settings.Section aria-labelledby="preferences"><Settings.Heading id="preferences">Preferences</Settings.Heading><Settings.Body><Settings.Row>Language</Settings.Row></Settings.Body></Settings.Section></AppShell.Content><AppShell.BottomBar aria-label="Main"><AppShell.NavItem asChild active><a href="#home">Home</a></AppShell.NavItem></AppShell.BottomBar></AppShell.Frame>)
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Preferences' })).toBeInTheDocument()
  })
  it('keeps dialog default sizing and focus restoration while allowing a confirm above it', async () => {
    const user = userEvent.setup()
    render(<Dialog><DialogTrigger>Open settings</DialogTrigger><DialogContent><DialogTitle>Settings</DialogTitle><DialogDescription>Preferences</DialogDescription><ConfirmDialog trigger={<button>Reset</button>} title="Reset?" description="Remove preferences" onConfirm={() => {}} /></DialogContent></Dialog>)
    await user.click(screen.getByRole('button', { name: 'Open settings' }))
    expect(screen.getByRole('dialog')).toHaveClass('w-[min(92vw,720px)]')
    await user.click(screen.getByRole('button', { name: 'Reset' }))
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset' })).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.getByRole('button', { name: 'Open settings' })).toHaveFocus()
  })
  it('migrates existing settings radios to one tab stop and arrow navigation', async () => {
    const user = userEvent.setup()
    const density = vi.fn()
    render(<><ThemeSwitch mode="dark" accent="signal" onSelect={() => {}} /><DensitySwitch density="comfortable" onChange={density} /></>)
    const comfortable = screen.getByRole('radio', { name: 'Comfortable' })
    comfortable.focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: 'Compact' })).toHaveFocus()
    expect(density).toHaveBeenCalledWith('compact')
  })
  it('keeps the existing externally controlled ToastViewport API', () => {
    render(<ToastViewport className="consumer-toast" toasts={[{ id: 'existing', title: 'Saved' }]} onDismiss={() => {}} />)
    expect(screen.getByText('Saved').closest('.apds-toast-viewport')).toHaveClass('consumer-toast')
  })
  it('owns toast expiry, pausing, bounded queues and unmount cleanup', () => {
    vi.useFakeTimers()
    let api!: ReturnType<typeof useLocalToast>
    function Harness() { api = useLocalToast({ duration: 1000, limit: 2 }); return <ToastProvider {...api}><ToastRegion /></ToastProvider> }
    const { unmount } = render(<Harness />)
    let first = ''
    act(() => { first = api.actions.push({ title: 'First' }) })
    act(() => { vi.advanceTimersByTime(400); api.actions.pause() })
    act(() => { vi.advanceTimersByTime(2000) })
    expect(api.state.toasts).toHaveLength(1)
    act(() => { api.actions.resume(); vi.advanceTimersByTime(600) })
    expect(api.state.toasts).toHaveLength(0)
    act(() => { api.actions.push({ title: 'One' }); api.actions.push({ title: 'Two' }); api.actions.push({ title: 'Action', actionLabel: 'Undo', onAction: () => {} }) })
    expect(api.state.toasts.map(item => item.title)).toEqual(['Two', 'Action'])
    act(() => { api.actions.dismiss(first); vi.advanceTimersByTime(2000) })
    expect(api.state.toasts.map(item => item.title)).toEqual(['Action'])
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
  it('shares toast actions with UI outside the viewport', async () => {
    function Trigger() { const { actions } = useToast(); return <button onClick={() => actions.push({ title: 'Shared' })}>Notify</button> }
    function Harness() { const toast = useLocalToast(); return <ToastProvider {...toast}><Trigger /><ToastRegion /></ToastProvider> }
    render(<Harness />)
    await userEvent.click(screen.getByRole('button', { name: 'Notify' }))
    expect(screen.getByText('Shared')).toBeInTheDocument()
  })
})
