import { ShieldCheck, Globe2, FileCheck2 } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import { BrandMark } from '@/components/BrandMark'
import { ThemeToggle } from '@/components/ThemeToggle'
import { ToastContainer } from '@/components/ui/Toast'

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Evidence-First Verification',
    desc: 'Cross-references claims against accredited international wires and knowledge registries.',
  },
  {
    icon: Globe2,
    title: '4-Layer URL Forensics',
    desc: 'Inspects domain registration age, typosquat risk, anti-bot metadata, and headline alignment.',
  },
  {
    icon: FileCheck2,
    title: 'Multi-Format Analysis',
    desc: 'Evaluate pasted claims, web links, uploaded documents, and scanned captures in one workspace.',
  },
] as const

export function AuthLayout() {
  return (
    <div
      className="flex min-h-screen flex-col lg:flex-row"
      style={{
        backgroundColor: 'var(--fs-bg)',
        color: 'var(--fs-text-primary)',
      }}
    >
      {/* Desktop Left Editorial Column */}
      <aside className="hidden flex-col justify-between border-r border-slate-800 bg-[#070A11] p-10 text-slate-100 lg:flex lg:w-[44%]">
        <div className="flex items-center justify-between">
          <Link to="/">
            <BrandMark />
          </Link>
          <span
            className="rounded-full border border-slate-700/80 bg-slate-900/90 px-3 py-1 text-[11px] font-bold tracking-wider uppercase"
            style={{ color: 'var(--fs-primary)' }}
          >
            FactScan Engine v2.0
          </span>
        </div>

        <div className="max-w-md space-y-6">
          <div>
            <p
              className="text-xs font-bold tracking-[0.12em] uppercase"
              style={{ color: 'var(--fs-primary)' }}
            >
              Clarity, Not Guesswork
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              Verify before you share.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Sign in to sync verification history, domain watchlists, radar alert preferences, and personal media literacy analytics across devices.
            </p>
          </div>

          <div className="space-y-4 border-t border-slate-800/80 pt-6">
            {PILLARS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3">
                <div
                  className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900"
                  style={{ color: 'var(--fs-primary)' }}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-500">
          Connected workspace for desktop, tablet, and mobile browsers.
        </p>
      </aside>

      {/* Right Auth Container */}
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between px-6 py-4">
          <div className="lg:hidden">
            <Link to="/">
              <BrandMark />
            </Link>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <Link
              to="/dashboard"
              className="text-xs font-semibold hover:underline"
              style={{ color: 'var(--fs-text-secondary)' }}
            >
              Continue as Guest →
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </main>
      </div>

      <ToastContainer />
    </div>
  )
}
