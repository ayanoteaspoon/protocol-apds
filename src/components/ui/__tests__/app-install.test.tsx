import { act, fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { AppInstall } from '../app-install'

function offer() {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt: vi.fn() })
  act(() => { window.dispatchEvent(event) })
  expect(event.defaultPrevented).toBe(true)
  return event
}

it('retains an offer for a late trigger, then consumes it only once', () => {
  const { rerender } = render(<AppInstall.Provider>{null}</AppInstall.Provider>)
  const event = offer()
  rerender(<AppInstall.Provider><AppInstall.Trigger>Install</AppInstall.Trigger></AppInstall.Provider>)
  fireEvent.click(screen.getByRole('button'))
  expect(event.prompt).toHaveBeenCalledTimes(1)
  expect(screen.queryByRole('button')).toBeNull()
})

it('only shows the trigger while the browser offers installation', () => {
  render(<AppInstall.Provider><AppInstall.Trigger>Install</AppInstall.Trigger></AppInstall.Provider>)
  expect(screen.queryByRole('button')).toBeNull()
  offer()
  expect(screen.getByRole('button')).toBeTruthy()
  fireEvent(window, new Event('appinstalled'))
  expect(screen.queryByRole('button')).toBeNull()
})
