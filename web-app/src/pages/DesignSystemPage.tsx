import { useState } from 'react'
import {
  Bell,
  Check,
  Link2,
  Lock,
  Mail,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfidenceRing,
  ConfirmDialog,
  DataTable,
  Dialog,
  Drawer,
  EmptyState,
  FactCheckResultSkeleton,
  FreshnessBadge,
  Input,
  SegmentedTabs,
  Select,
  Textarea,
  VerdictBadge,
  type TableColumn,
} from '@/components'
import { useTheme, useToast } from '@/hooks'
import { ACCENT_PALETTES } from '@/store'
import type { ThemeMode } from '@/types'

interface PreviewRow {
  id: number
  claim: string
  format: string
  verdict: 'REAL' | 'FAKE' | 'MISLEADING' | 'UNVERIFIED'
  confidence: number
  source: string
}

const PREVIEW_ROWS: PreviewRow[] = [
  {
    id: 1,
    claim: 'Official wire report on international trade accord',
    format: 'URL',
    verdict: 'REAL',
    confidence: 96,
    source: 'reuters.com',
  },
  {
    id: 2,
    claim: 'Miracle citrus remedy cures chronic condition in 48 hours',
    format: 'TEXT_CLAIM',
    verdict: 'FAKE',
    confidence: 98,
    source: 'Viral Forward',
  },
  {
    id: 3,
    claim: 'Out-of-context chart circulating with altered headline',
    format: 'IMAGE_OCR',
    verdict: 'MISLEADING',
    confidence: 81,
    source: 'Uploaded Capture',
  },
  {
    id: 4,
    claim: 'Unpublished rumor from newly registered domain',
    format: 'URL',
    verdict: 'UNVERIFIED',
    confidence: 45,
    source: 'example-news.xyz',
  },
]

export function DesignSystemPage() {
  const { mode, resolvedMode, palette, setMode, setPalette } = useTheme()
  const { showToast } = useToast()

  const [sampleUrl, setSampleUrl] = useState('www.bbc.co.uk/news')
  const [samplePassword, setSamplePassword] = useState('FactScan2026!')
  const [sampleClaim, setSampleClaim] = useState(
    'Paste an article URL, forwarded message, or uploaded document excerpt to test controls.'
  )
  const [sampleFilter, setSampleFilter] = useState('all')
  const [segmentValue, setSegmentValue] = useState<'chat' | 'quick'>('quick')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [showSkeleton, setShowSkeleton] = useState(false)

  const columns: TableColumn<PreviewRow>[] = [
    {
      key: 'claim',
      header: 'Claim / Target',
      sortable: true,
      sortValue: (r) => r.claim,
      render: (r) => (
        <div className="max-w-md">
          <p className="truncate font-semibold">{r.claim}</p>
          <p className="text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
            {r.source} · {r.format}
          </p>
        </div>
      ),
    },
    {
      key: 'verdict',
      header: 'Verdict',
      sortable: true,
      sortValue: (r) => r.verdict,
      render: (r) => <VerdictBadge verdict={r.verdict} />,
    },
    {
      key: 'confidence',
      header: 'Confidence',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.confidence,
      render: (r) => <span className="tabular-nums font-bold">{r.confidence}%</span>,
    },
  ]

  return (
    <div className="fs-animate-in space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p
            className="text-[11px] font-bold tracking-[0.09em] uppercase"
            style={{ color: 'var(--fs-primary)' }}
          >
            FactScan AI UI Kit
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
            Design System &amp; Reusable Component Library
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--fs-text-secondary)' }}>
            Web-adapted tokens from the Android app across Light, Dark Navy, OLED Pitch Black, and 10 accent palettes.
          </p>
        </div>
        <FreshnessBadge label={`Mode: ${resolvedMode} · ${palette.name}`} />
      </div>

      {/* 1. Theme Modes & 10 Palettes */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Color Tokens, Display Modes &amp; 10 Accent Palettes</CardTitle>
            <CardDescription>
              Zero heavy gradients — crisp hairline surfaces with contrast-aware primary buttons.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {(['LIGHT', 'DARK', 'OLED_BLACK', 'SYSTEM'] as ThemeMode[]).map((m) => (
              <Button
                key={m}
                size="sm"
                variant={mode === m ? 'primary' : 'secondary'}
                onClick={() => setMode(m)}
              >
                {m.replace('_', ' ')}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2 sm:grid-cols-5">
            {ACCENT_PALETTES.map((p) => {
              const active = p.name === palette.name
              return (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => setPalette(p)}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition"
                  style={{
                    backgroundColor: active ? p.soft : 'var(--fs-surface-muted)',
                    borderColor: active ? p.primary : 'var(--fs-border)',
                  }}
                >
                  <span
                    className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: p.primary, color: p.onPrimary }}
                  >
                    {active && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                  </span>
                  <span className="truncate">{p.name}</span>
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* 2. Buttons, Badges & Gauges */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Buttons &amp; Segmented Tabs</CardTitle>
              <CardDescription>Primary, secondary, outline, ghost, danger &amp; loading states</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <Button leftIcon={<Sparkles className="h-4 w-4" />}>Primary Action</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger" leftIcon={<Trash2 className="h-4 w-4" />}>
                Delete
              </Button>
              <Button isLoading>Analyzing...</Button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <SegmentedTabs
                value={segmentValue}
                onChange={setSegmentValue}
                options={[
                  { value: 'chat', label: 'AI Chat' },
                  { value: 'quick', label: 'Quick Verify' },
                ]}
              />
              <div className="flex flex-wrap gap-1.5">
                <VerdictBadge verdict="REAL" confidence={96} />
                <VerdictBadge verdict="FAKE" confidence={98} />
                <VerdictBadge verdict="MISLEADING" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Confidence Meters &amp; Semantic Badges</CardTitle>
              <CardDescription>Tabular numbers and calibrated verdict rings</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center justify-around gap-4 py-2">
              <ConfidenceRing value={96} verdict="REAL" size={102} label="reliable" />
              <ConfidenceRing value={89} verdict="FAKE" size={102} label="flagged" />
              <ConfidenceRing value={45} verdict="UNCERTAIN" size={102} label="uncertain" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3. Inputs & Form Controls */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Form Inputs, Selects &amp; Textareas</CardTitle>
            <CardDescription>Consistent padding, focus rings, password toggle &amp; character counter</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Input
              label="Article URL"
              value={sampleUrl}
              onChange={(e) => setSampleUrl(e.target.value)}
              leftIcon={<Link2 className="h-4 w-4" />}
              hint="Supports www. and bare domain URLs"
            />
            <Input
              label="Account Password"
              type="password"
              showPasswordToggle
              value={samplePassword}
              onChange={(e) => setSamplePassword(e.target.value)}
              leftIcon={<Lock className="h-4 w-4" />}
            />
            <Select
              label="Verdict Filter"
              value={sampleFilter}
              onChange={(e) => setSampleFilter(e.target.value)}
              options={[
                { value: 'all', label: 'All Verifications' },
                { value: 'real', label: 'Verified Real' },
                { value: 'fake', label: 'Flagged Fake' },
                { value: 'uncertain', label: 'Uncertain (< 50%)' },
              ]}
            />
          </div>

          <div className="grid gap-4 pt-2 md:grid-cols-2">
            <Textarea
              label="News Claim or Document Excerpt"
              value={sampleClaim}
              onChange={(e) => setSampleClaim(e.target.value)}
              showCharCount
              maxLength={4000}
              rows={3}
            />
            <Input
              label="Validation Error Example"
              defaultValue="user@example.com"
              leftIcon={<Mail className="h-4 w-4" />}
              error="Test domains (e.g. example.com) are rejected by auth/login.php"
            />
          </div>
        </CardContent>
      </Card>

      {/* 4. Interactive Table + Dialog / Drawer / Toast / Skeleton Triggers */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Sortable Responsive DataTable</h2>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setShowSkeleton((s) => !s)}
            >
              {showSkeleton ? 'Show Table' : 'Preview Loading Skeleton'}
            </Button>
          </div>
          <DataTable
            data={PREVIEW_ROWS}
            columns={columns}
            getRowKey={(row) => row.id}
            isLoading={showSkeleton}
            onRowClick={(row) =>
              showToast({
                title: `Selected ${row.verdict} sample`,
                description: row.claim,
                variant: row.verdict === 'REAL' ? 'success' : 'warning',
              })
            }
          />
        </div>

        <Card className="lg:col-span-4">
          <CardHeader>
            <div>
              <CardTitle>Dialogs, Drawers &amp; Toasts</CardTitle>
              <CardDescription>Accessible overlay &amp; feedback triggers</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            <Button fullWidth variant="secondary" onClick={() => setDialogOpen(true)}>
              Open Standard Dialog
            </Button>
            <Button fullWidth variant="danger" onClick={() => setConfirmOpen(true)}>
              Open Confirm Dialog
            </Button>
            <Button
              fullWidth
              variant="outline"
              leftIcon={<Bell className="h-4 w-4" />}
              onClick={() => setDrawerOpen(true)}
            >
              Open Slide-Over Drawer
            </Button>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  showToast({
                    title: 'Verification Complete',
                    description: 'Report saved cleanly.',
                    variant: 'success',
                  })
                }
              >
                Success Toast
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  showToast({
                    title: 'Suspicious Domain',
                    description: 'Lookalike hostname detected.',
                    variant: 'error',
                  })
                }
              >
                Error Toast
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 5. Shimmer & Empty State Preview */}
      <div className="grid gap-6 lg:grid-cols-2">
        <FactCheckResultSkeleton />
        <EmptyState
          icon={<Search className="h-5 w-5" />}
          title="No Saved Verifications Yet"
          description="Bookmarked analyses from the URL Forensics or Claim Verifier workspaces appear here."
          action={<Button size="sm">Verify Your First Claim</Button>}
        />
      </div>

      {/* Modals & Drawer Instances */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Analysis Report Dialog"
        description="Accessible Escape-to-close dialog primitive."
        footer={
          <>
            <Button variant="ghost" onClick={() => setDialogOpen(false)}>
              Close
            </Button>
            <Button onClick={() => setDialogOpen(false)}>Acknowledge</Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed" style={{ color: 'var(--fs-text-secondary)' }}>
          This dialog adapts seamlessly across mobile and desktop viewports with locked header/footer bars and scrollable body content.
        </p>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false)
          showToast({
            title: 'Action Confirmed',
            description: 'Confirmation callback executed.',
            variant: 'info',
          })
        }}
        title="Clear Local Check History?"
        message="This removes cached verification records from your browser session. Server bookmarks remain intact."
        confirmLabel="Clear History"
        danger
      />

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Sample Slide-Over Drawer"
        subtitle="Used for Live Hoax Radar & mobile navigation"
      >
        <div className="space-y-3">
          <Badge tone="accent">Responsive Drawer</Badge>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--fs-text-secondary)' }}>
            Drawers keep secondary inspection tasks cleanly off the main canvas on desktop and expand smoothly on smaller screens.
          </p>
        </div>
      </Drawer>
    </div>
  )
}
