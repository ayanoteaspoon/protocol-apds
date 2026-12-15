import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Button, type ButtonProps } from './button'

interface InstallPrompt extends Event {
  prompt(): Promise<unknown>
}

const InstallContext = createContext<(() => void) | null>(null)

/** Mount once near the app root so a lazy settings dialog can use the browser's one-shot prompt. */
function Provider({ children, onError }: { children: ReactNode; onError?: (error: unknown) => void }) {
  const [offer, setOffer] = useState<InstallPrompt | null>(null)
  useEffect(() => {
    const available = (event: Event) => {
      if (window.matchMedia?.('(display-mode: standalone)').matches) return
      event.preventDefault()
      setOffer(event as InstallPrompt)
    }
    const installed = () => setOffer(null)
    window.addEventListener('beforeinstallprompt', available)
    window.addEventListener('appinstalled', installed)
    return () => {
      window.removeEventListener('beforeinstallprompt', available)
      window.removeEventListener('appinstalled', installed)
    }
  }, [])

  async function install() {
    if (!offer) return
    setOffer(null)
    try {
      await offer.prompt()
    } catch (error) {
      onError?.(error)
    }
  }

  return <InstallContext.Provider value={offer ? install : null}>{children}</InstallContext.Provider>
}

function Trigger(props: Omit<ButtonProps, 'onClick' | 'asChild' | 'type'>) {
  const install = useContext(InstallContext)
  if (!install) return null
  return <Button {...props} type="button" onClick={install} />
}

export const AppInstall = { Provider, Trigger }
