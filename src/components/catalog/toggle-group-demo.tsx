import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { ToggleGroup } from '@/components/ui/toggle-group'

type Sector = 'valley-iv' | 'wuling' | 'originium-lab' | 'aic-core' | 'foundry' | 'orbital' | 'sector-9'
type Capability = 'streaming' | 'grounding' | 'json-schema' | 'code-exec' | 'vision' | 'cache' | 'audit' | 'legacy'
type Cadence = 'realtime' | '5m' | '15m' | '1h' | '1d' | '1w'

export function ToggleGroupDemo() {
  const [sector, setSector] = useState<Sector | null>('valley-iv')
  const [capabilities, setCapabilities] = useState<Capability[]>(['streaming', 'json-schema'])
  const [cadence, setCadence] = useState<Cadence | null>('15m')

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="type-label text-on-surface-muted">Single-select · wrapping &amp; deselectable</span>
          <span className="font-mono text-[11px] text-on-surface-variant">
            {sector ?? 'all sectors'}
          </span>
        </div>
        <ToggleGroup.Root
          type="single"
          deselectable
          value={sector}
          onValueChange={setSector}
          aria-label="Filter by sector"
        >
          <ToggleGroup.Item value="valley-iv" icon="location_on">Valley IV</ToggleGroup.Item>
          <ToggleGroup.Item value="wuling" icon="warehouse">Wuling Depot</ToggleGroup.Item>
          <ToggleGroup.Item value="originium-lab" icon="science">Originium Lab</ToggleGroup.Item>
          <ToggleGroup.Item value="aic-core" icon="monitoring">AIC Core</ToggleGroup.Item>
          <ToggleGroup.Item value="foundry" icon="factory">Foundry</ToggleGroup.Item>
          <ToggleGroup.Item value="orbital" icon="rocket_launch">Orbital Relay</ToggleGroup.Item>
          <ToggleGroup.Item value="sector-9" icon="lock" disabled>Sector 9</ToggleGroup.Item>
        </ToggleGroup.Root>
      </div>

      <Separator />

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="type-label text-on-surface-muted">
            Multi-select filter chips ({capabilities.length} active)
          </span>
          {capabilities.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => setCapabilities([])}>
              Clear
            </Button>
          )}
        </div>
        <ToggleGroup.Root
          type="multiple"
          value={capabilities}
          onValueChange={setCapabilities}
          aria-label="Model capabilities"
        >
          <ToggleGroup.Item value="streaming" icon="bolt">Streaming</ToggleGroup.Item>
          <ToggleGroup.Item value="grounding" icon="search">Grounding</ToggleGroup.Item>
          <ToggleGroup.Item value="json-schema" icon="data_object">JSON Schema</ToggleGroup.Item>
          <ToggleGroup.Item value="code-exec" icon="code">Code Exec</ToggleGroup.Item>
          <ToggleGroup.Item value="vision" icon="visibility">Vision</ToggleGroup.Item>
          <ToggleGroup.Item value="cache" icon="cached">Prompt Cache</ToggleGroup.Item>
          <ToggleGroup.Item value="audit" icon="verified_user">Audit Log</ToggleGroup.Item>
          <ToggleGroup.Item value="legacy" icon="block" disabled>Legacy v1</ToggleGroup.Item>
        </ToggleGroup.Root>
      </div>

      <Separator />

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="type-label text-on-surface-muted">Grid layout override · compact</span>
          <span className="font-mono text-[11px] text-on-surface-variant">{cadence}</span>
        </div>
        <ToggleGroup.Root
          type="single"
          size="sm"
          value={cadence}
          onValueChange={setCadence}
          aria-label="Polling cadence"
          className="grid grid-cols-2 sm:grid-cols-3"
        >
          <ToggleGroup.Item value="realtime">Realtime</ToggleGroup.Item>
          <ToggleGroup.Item value="5m">Every 5m</ToggleGroup.Item>
          <ToggleGroup.Item value="15m">Every 15m</ToggleGroup.Item>
          <ToggleGroup.Item value="1h">Hourly</ToggleGroup.Item>
          <ToggleGroup.Item value="1d">Daily</ToggleGroup.Item>
          <ToggleGroup.Item value="1w">Weekly</ToggleGroup.Item>
        </ToggleGroup.Root>
      </div>
    </div>
  )
}
