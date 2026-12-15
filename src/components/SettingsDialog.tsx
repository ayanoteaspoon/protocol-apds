import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { ToggleGroup } from '@/components/ui/toggle-group'
import { Settings } from '@/components/patterns/settings'
import { ProfileAvatar } from '@/components/ProfileAvatar'
import { cn } from '@/lib/utils'
import { PROFILE } from '@/data/profile'
import {
  ARCHIVED_ACCENTS,
  THEME_OPTIONS,
  type Density,
  type ThemeAccent,
  type ThemeMode,
} from '@/data/theme'

interface SettingsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  theme: ThemeMode
  accent: ThemeAccent
  onSelectTheme: (mode: ThemeMode, accent: ThemeAccent) => void
  density: Density
  onDensityChange: (density: Density) => void
  onOpenApiKeys: () => void
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return <Settings.Section><Settings.Heading>{label}</Settings.Heading><Settings.Body>{children}</Settings.Body></Settings.Section>
}

/** 3-state theme switch: Dark · Hybrid (dark chrome + stone canvas) · Light. */
export function ThemeSwitch({
  mode,
  accent,
  onSelect,
}: {
  mode: ThemeMode
  accent: ThemeAccent
  onSelect: (mode: ThemeMode, accent: ThemeAccent) => void
}) {
  return (
    <Settings.Row>
      <span className="type-label text-on-surface-muted">Theme</span>
      <ToggleGroup.Root type="single" value={`${mode}-${accent}`} aria-label="Theme" onValueChange={value => {
        const option = THEME_OPTIONS.find(opt => `${opt.mode}-${opt.accent}` === value)
        if (option) onSelect(option.mode, option.accent)
      }}>
        {THEME_OPTIONS.map((opt) => {
          const archived = ARCHIVED_ACCENTS.includes(opt.accent)
          const selected = opt.mode === mode && opt.accent === accent
          return (
            <ToggleGroup.Item
              value={`${opt.mode}-${opt.accent}`}
              key={`${opt.mode}-${opt.accent}`}
              type="button"
              disabled={archived}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium transition-colors duration-100',
                archived ? 'cursor-not-allowed opacity-35' : 'cursor-pointer',
                selected
                  ? 'bg-surface-floating text-on-surface shadow-xs'
                  : 'text-on-surface-muted hover:text-on-surface'
              )}
            >
              <span
                aria-hidden="true"
                className="relative h-3.5 w-3.5 shrink-0 overflow-hidden rounded-[4px] ring-1 ring-outline/80"
                style={{ background: opt.preview.surface }}
              >
                {opt.preview.chrome && (
                  <span
                    className="absolute inset-y-0 left-0 w-[42%]"
                    style={{ background: opt.preview.chrome }}
                  />
                )}
                <span
                  className="absolute bottom-0 right-0 h-2 w-2"
                  style={{ background: opt.preview.accent, clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
                />
              </span>
              <span>{opt.label}</span>
            </ToggleGroup.Item>
          )
        })}
      </ToggleGroup.Root>
    </Settings.Row>
  )
}

/** Comfortable ⇄ compact: resizes controls and table rows app-wide. */
export function DensitySwitch({ density, onChange }: { density: Density; onChange: (d: Density) => void }) {
  return <Settings.Row><span className="type-label text-on-surface-muted">Density</span>
    <ToggleGroup.Root type="single" value={density} onValueChange={value => { if (value) onChange(value) }} aria-label="Density">
      <ToggleGroup.Item value="comfortable" aria-label="Comfortable"><Icon name="density_medium" size={15} /></ToggleGroup.Item>
      <ToggleGroup.Item value="compact" aria-label="Compact"><Icon name="density_small" size={15} /></ToggleGroup.Item>
    </ToggleGroup.Root>
  </Settings.Row>
}

/** The single home for appearance and account settings. */
export function SettingsDialog({
  open,
  onOpenChange,
  theme,
  accent,
  onSelectTheme,
  density,
  onDensityChange,
  onOpenApiKeys,
}: SettingsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="sm" className="gap-5">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>Appearance and account. Saved in this browser.</DialogDescription>
        </DialogHeader>

        <Section label="Account">
          <div className="flex items-center gap-3 px-1.5 py-1">
            <ProfileAvatar size={44} className="ring-surface-container-high" />
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-[14px] font-semibold text-on-surface">{PROFILE.name}</span>
              <span className="truncate text-[12px] text-on-surface-muted">{PROFILE.role}</span>
            </span>
          </div>
        </Section>

        <Section label="Appearance">
          <ThemeSwitch mode={theme} accent={accent} onSelect={onSelectTheme} />
          <DensitySwitch density={density} onChange={onDensityChange} />
        </Section>

        <Section label="Developer">
          <div className="flex flex-wrap gap-2 p-1">
            <Button variant="surface" onClick={onOpenApiKeys}>
              <Icon name="key" size={16} />
              API key
            </Button>
            <Button variant="surface" asChild>
              <a href="https://github.com/AyanoT1/protocol-apds" target="_blank" rel="noreferrer">
                <Icon name="code" size={16} />
                GitHub repo
              </a>
            </Button>
          </div>
        </Section>
      </DialogContent>
    </Dialog>
  )
}
