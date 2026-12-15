import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p
        className="text-sm font-bold tracking-widest uppercase"
        style={{ color: 'var(--fs-primary)' }}
      >
        404
      </p>
      <h1 className="mt-2 text-2xl font-extrabold">Page Not Found</h1>
      <p className="mt-2 text-sm" style={{ color: 'var(--fs-text-secondary)' }}>
        The requested route is not configured cleanly or does not exist.
      </p>
      <Link
        to="/dashboard"
        className="mt-5 rounded-xl px-4 py-2 text-sm font-semibold shadow-sm transition hover:brightness-105"
        style={{
          backgroundColor: 'var(--fs-primary)',
          color: 'var(--fs-on-primary)',
        }}
      >
        Go to Dashboard
      </Link>
    </div>
  )
}
