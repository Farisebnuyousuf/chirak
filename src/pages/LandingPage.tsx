import { Link } from 'react-router-dom'

export function LandingPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-12">
      <h1 id="main-content" tabIndex={-1}>
        Chirak
      </h1>
      <p className="text-muted-foreground mt-4">
        Scholarships for Kerala polytechnic diploma students — see what you
        are eligible for, in one place.
      </p>
      <p className="mt-6 text-sm text-muted-foreground">
        This is a scaffold. Routes are wired up; features are being built.
      </p>
      <nav className="mt-8 flex gap-3">
        <Link
          to="/profile"
          className="px-4 py-2 rounded-lg bg-primary text-surface text-sm font-medium"
        >
          Start your profile
        </Link>
        <Link
          to="/about"
          className="px-4 py-2 rounded-lg border border-muted bg-surface text-sm font-medium"
        >
          About
        </Link>
      </nav>
    </main>
  )
}
