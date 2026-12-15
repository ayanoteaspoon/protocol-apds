import * as React from 'react'
import { Grid, Stack, Inline } from '@/components/ui/layout'
import { Heading, Text, Prose } from '@/components/ui/typography'
import { ChoiceCard } from '@/components/ui/choice-card'
import { ActionTile } from '@/components/ui/action-tile'
import { Button } from '@/components/ui/button'
import { Settings } from '@/components/patterns/settings'

export function CompositionDemo() {
  const [delivery, setDelivery] = React.useState('standard')
  const [updates, setUpdates] = React.useState<string[]>([])
  return <Stack gap={{ base: 'md', lg: 'lg' }}>
    <Heading level={3}>Arrange content without layout classes</Heading>
    <Text tone="muted">Resize the viewport: the grid becomes two columns and descriptions wrap.</Text>
    <Grid columns={{ base: 1, sm: 2 }}>
      <ChoiceCard.Root type="single" value={delivery} onValueChange={setDelivery} aria-label="Delivery">
        <ChoiceCard.Item value="standard"><ChoiceCard.Leading>A</ChoiceCard.Leading><ChoiceCard.Content><ChoiceCard.Label>Standard delivery</ChoiceCard.Label><ChoiceCard.Description>Consolidated delivery with a longer description that remains readable on a phone.</ChoiceCard.Description></ChoiceCard.Content></ChoiceCard.Item>
        <ChoiceCard.Item value="express"><ChoiceCard.Label>Express delivery</ChoiceCard.Label></ChoiceCard.Item>
        <ChoiceCard.Item value="unavailable" disabled><ChoiceCard.Label>Unavailable service</ChoiceCard.Label></ChoiceCard.Item>
      </ChoiceCard.Root>
      <ChoiceCard.Root type="multiple" value={updates} onValueChange={setUpdates} aria-label="Notifications">
        <ChoiceCard.Item value="email"><ChoiceCard.Label>Email updates</ChoiceCard.Label></ChoiceCard.Item>
        <ChoiceCard.Item value="push-updates"><ChoiceCard.Label>Mobile updates</ChoiceCard.Label></ChoiceCard.Item>
      </ChoiceCard.Root>
    </Grid>
    <Inline><Button variant="filled">Continue</Button><Button variant="neutral">Cancel</Button></Inline>
    <ActionTile.Root asChild><a href="#composition"><ActionTile.Content><ActionTile.Label>Read the composition guide</ActionTile.Label><ActionTile.Description>A multiline action surface with native link behavior.</ActionTile.Description></ActionTile.Content></a></ActionTile.Root>
    <Settings.Section><Settings.Heading>Reusable sections</Settings.Heading><Settings.Body><Settings.Row><Text>Preferences</Text><Button>Manage</Button></Settings.Row></Settings.Body></Settings.Section>
    <Prose><h3>Parser-independent prose</h3><p>Any renderer can supply semantic content. Tables, alerts, progress and disclosures keep their existing APDS APIs.</p><ul><li>Caller owns content and application state.</li><li>APDS owns spacing, type and control geometry.</li></ul></Prose>
  </Stack>
}
