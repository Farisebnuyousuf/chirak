import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Bookmark, Compass, Info, UserRound, type LucideIcon } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { APP_NAME, APP_TAGLINE, PRIVACY_SHORT } from '@/lib/copy'

interface NavItem {
  to: string
  label: string
  Icon: LucideIcon
  mobile?: boolean
}

const navItems: NavItem[] = [
  { to: '/schemes', label: 'Matches', Icon: Compass, mobile: true },
  { to: '/tracker', label: 'Tracker', Icon: Bookmark, mobile: true },
  { to: '/profile', label: 'Profile', Icon: UserRound, mobile: true },
  { to: '/about', label: 'About', Icon: Info },
]

const titles: Record<string, string> = {
  '/': 'Chirak — scholarships for Kerala polytechnic diploma students',
  '/profile': 'Your profile · Chirak',
  '/schemes': 'Your matches · Chirak',
  '/tracker': 'Your tracker · Chirak',
  '/about': 'About · Chirak',
}

function Brand() {
  return (
    <NavLink to="/" className="flex items-center gap-2.5 rounded-base">
      <Logo className="h-9 w-9 shrink-0" />
      <span className="leading-tight">
        <span className="block font-display text-xl font-semibold tracking-tight text-ink">
          {APP_NAME}
        </span>
        <span className="block text-[11px] font-medium text-muted">
          Kerala polytechnic scholarships
        </span>
      </span>
    </NavLink>
  )
}

function navClass(active: boolean, mobile = false) {
  const base = mobile
    ? 'flex min-h-12 flex-col items-center justify-center gap-1 rounded-base px-2 py-1 text-[11px] font-semibold'
    : 'flex min-h-11 items-center gap-3 rounded-base px-3 text-sm font-semibold'
  return `${base} ${
    active
      ? 'bg-[#e7efe9] text-primary'
      : 'text-muted hover:bg-[#f2eee3] hover:text-ink'
  }`
}

export function Layout() {
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const title =
      titles[pathname] ??
      (pathname.startsWith('/schemes/') ? 'Scheme details · Chirak' : 'Chirak')
    document.title = title

    const heading = mainRef.current?.querySelector<HTMLElement>('h1')
    if (heading) {
      if (!heading.hasAttribute('tabindex')) heading.tabIndex = -1
      heading.focus({ preventScroll: true })
    }
  }, [pathname])

  return (
    <div className="min-h-dvh bg-canvas">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[#e4ddcd] bg-[#fbf8f1] px-4 py-6 lg:flex">
        <div className="px-2">
          <Brand />
        </div>
        <nav aria-label="Primary" className="mt-8 flex flex-col gap-1">
          {navItems.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => navClass(isActive)}>
              <Icon aria-hidden="true" size={19} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto rounded-soft border border-[#e4ddcd] bg-surface p-4">
          <p className="text-xs leading-relaxed text-muted">{PRIVACY_SHORT}</p>
          <p className="mt-2 text-xs leading-relaxed text-muted">{APP_TAGLINE}</p>
        </div>
      </aside>

      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#e4ddcd] bg-canvas/95 px-4 py-3 backdrop-blur lg:hidden">
        <Brand />
        <NavLink
          to="/about"
          className="flex min-h-11 min-w-11 items-center justify-center rounded-base text-muted"
          aria-label="About Chirak"
        >
          <Info aria-hidden="true" size={22} />
        </NavLink>
      </header>

      <div className="lg:pl-64">
        <main
          id="main-content"
          ref={mainRef}
          tabIndex={-1}
          className="mx-auto w-full max-w-[1120px] px-4 pb-28 pt-8 sm:px-6 lg:px-10 lg:pb-16 lg:pt-12"
        >
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom tabs */}
      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#e4ddcd] bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-3 gap-1 px-2 py-1.5">
          {navItems
            .filter((item) => item.mobile)
            .map(({ to, label, Icon }) => (
              <NavLink key={to} to={to} className={({ isActive }) => navClass(isActive, true)}>
                {({ isActive }) => (
                  <>
                    <Icon aria-hidden="true" size={20} strokeWidth={isActive ? 2.5 : 2} />
                    {label}
                  </>
                )}
              </NavLink>
            ))}
        </div>
      </nav>
    </div>
  )
}
