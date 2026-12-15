import * as React from 'react'
import { createRoot } from 'react-dom/client'
import {
  AppShell, Page, Button, Icon, ChoiceCard, ActionTile, Settings, ToggleGroup,
  Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription,
  Progress, SegmentedControl, ToastProvider, ToastRegion, useLocalToast,
  ThemeProvider, usePersistentTheme, Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from '@teaspoonlabs/protocol-apds'
import { Stack, Inline, Grid, Heading, Text, Prose } from '@teaspoonlabs/protocol-apds/composition'
import '@teaspoonlabs/protocol-apds/styles.css'
import './index.css'

function Demo() {
  const theme = usePersistentTheme({ prefix: 'apds-validation' })
  const toast = useLocalToast()
  const [plan, setPlan] = React.useState('standard')
  const [notifications, setNotifications] = React.useState<string[]>([])
  const [view, setView] = React.useState('overview-page')
  const [period, setPeriod] = React.useState('week')
  const navigation = <><AppShell.NavItem active={view === 'overview-page'} onClick={() => setView('overview-page')}><Icon name="home" />Overview</AppShell.NavItem><AppShell.NavItem active={view === 'preferences'} onClick={() => setView('preferences')}><Icon name="settings" />Preferences</AppShell.NavItem></>
  return <ThemeProvider {...theme}><ToastProvider {...toast}><AppShell.Frame>
    <AppShell.TopNav><Heading level={1} size="sm">Packed APDS consumer</Heading><AppShell.Navigation aria-label="Primary">{navigation}</AppShell.Navigation><Inline gap="sm">
      <Button onClick={() => theme.actions.setTheme(theme.state.theme === 'dark' ? 'light' : 'dark')}>Toggle theme</Button>
      <Button onClick={() => theme.actions.setDensity(theme.state.density === 'compact' ? 'comfortable' : 'compact')}>Toggle density</Button>
    </Inline></AppShell.TopNav>
    <AppShell.Content><Page.Root><Page.Body scroll inset="responsive" data-testid="scroll-body"><Page.Center size="lg"><Stack gap={{ base: 'md', lg: 'lg' }}>
      <Heading level={2} size="lg">Compose across screen sizes</Heading>
      <Text tone="muted">Neutral content validates the installed tarball without copying application questions. Current page: {view}.</Text>
      <Grid columns={{ base: 1, sm: 2 }} gap={{ base: 'md', lg: 'lg' }}>
        <ChoiceCard.Root type="single" value={plan} onValueChange={setPlan} aria-label="Delivery plan">
          <ChoiceCard.Item value="standard"><ChoiceCard.Leading>A</ChoiceCard.Leading><ChoiceCard.Content><ChoiceCard.Label>Standard delivery</ChoiceCard.Label><ChoiceCard.Description>A long wrapped description with an uninterrupted identifier example_identifier_that_should_wrap_without_forcing_the_phone_viewport_wider_than_the_screen.</ChoiceCard.Description></ChoiceCard.Content></ChoiceCard.Item>
          <ChoiceCard.Item value="express"><ChoiceCard.Label>Express delivery</ChoiceCard.Label></ChoiceCard.Item>
          <ChoiceCard.Item value="unavailable" disabled><ChoiceCard.Label>Unavailable delivery</ChoiceCard.Label></ChoiceCard.Item>
        </ChoiceCard.Root>
        <ChoiceCard.Root type="multiple" value={notifications} onValueChange={setNotifications} aria-label="Notification channels">
          <ChoiceCard.Item value="email"><ChoiceCard.Content><ChoiceCard.Label>Email updates</ChoiceCard.Label><ChoiceCard.Description>Independent controlled selection.</ChoiceCard.Description></ChoiceCard.Content></ChoiceCard.Item>
          <ChoiceCard.Item value="push" tone="success"><ChoiceCard.Content><ChoiceCard.Label>Mobile updates</ChoiceCard.Label><ChoiceCard.Description>Feedback is supplied by the application.</ChoiceCard.Description></ChoiceCard.Content></ChoiceCard.Item>
        </ChoiceCard.Root>
      </Grid>
      <ActionTile.Root onClick={() => toast.actions.push({ title: 'Saved preferences', variant: 'success' }, { duration: 0 })}><ActionTile.Content><ActionTile.Label>Save preferences</ActionTile.Label><ActionTile.Description>Multiline action tile; persistent toast validates bottom navigation clearance.</ActionTile.Description></ActionTile.Content></ActionTile.Root>
      <Inline><Button variant="filled" onClick={() => toast.actions.push({ title: 'Saved' })}>Submit</Button><Button variant="neutral">Cancel</Button><Button size="icon-sm" aria-label="Settings shortcut"><Icon name="settings" /></Button></Inline>
      <SegmentedControl width="responsive" aria-label="Period" value={period} onChange={setPeriod} options={[{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />
      <Progress aria-label="Completion" value={65} tone="success" />
      <Settings.Section aria-labelledby="appearance"><Settings.Heading id="appearance">Appearance</Settings.Heading><Settings.Body><Settings.Row><Text>Density</Text><ToggleGroup.Root type="single" value={theme.state.density} aria-label="Density" onValueChange={value => { if (value) theme.actions.setDensity(value) }}><ToggleGroup.Item value="comfortable">Comfortable</ToggleGroup.Item><ToggleGroup.Item value="compact">Compact</ToggleGroup.Item></ToggleGroup.Root></Settings.Row></Settings.Body></Settings.Section>
      <Dialog><DialogTrigger asChild><Button>Open settings</Button></DialogTrigger><DialogContent size="sm"><DialogHeader><DialogTitle>Settings</DialogTitle><DialogDescription>Native modal focus and escape behavior.</DialogDescription></DialogHeader><Settings.Section><Settings.Heading>General</Settings.Heading><Settings.Body><Settings.Row><Text>Selection</Text><Text>{plan}</Text></Settings.Row></Settings.Body></Settings.Section></DialogContent></Dialog>
      <Table><TableHeader><TableRow><TableHead>Record</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader><TableBody>{['One', 'Two', 'Three'].map(record => <TableRow key={record}><TableCell>{record}</TableCell><TableCell>Available</TableCell><TableCell><Button size="icon-sm" aria-label={`Edit ${record}`}><Icon name="settings" /></Button></TableCell></TableRow>)}</TableBody></Table>
      <Prose><h2>Reader content</h2><p>Semantic content can come from any parser. Application-specific embeds and reading observers stay in the consumer.</p><ul><li>Layout primitives accept responsive tokens.</li><li>Cards have accessible labels and descriptions.</li></ul><pre><code>an_uninterrupted_code_line_that_stays_inside_a_scrollable_block_rather_than_expanding_the_page_width</code></pre></Prose>
    </Stack></Page.Center></Page.Body></Page.Root></AppShell.Content>
    <AppShell.BottomBar aria-label="Primary mobile">{navigation}</AppShell.BottomBar><ToastRegion />
  </AppShell.Frame></ToastProvider></ThemeProvider>
}
createRoot(document.getElementById('root')!).render(<Demo />)
