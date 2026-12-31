import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, ExternalLink, Menu, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import {
  ASSOCIATION_FULL_NAME,
  ASSOCIATION_NAME,
  COLLEGE_SHORT_NAME,
  INFOSPHERE_URL,
} from '../lib/constants';
import { useVisibility } from '../lib/visibility';

const ASSOCIATION_LINKS = [
  { to: '/committee', label: 'Office Bearers (Members)', pageKey: 'committee' },
  { to: '/faculty', label: 'Faculty', pageKey: 'faculty' },
  { to: '/lensfed', label: 'LENSFED Chapter', pageKey: 'lensfed' },
  { to: '/recruiters', label: 'Recruiters', pageKey: 'recruiters' },
  { to: '/links', label: 'Useful Links', pageKey: 'links' },
  { to: '/techfest/register', label: 'Tech Fest Registration', pageKey: 'techfest' },
  { to: '/feedback', label: 'Feedback', pageKey: 'feedback' },
];

export default function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [assocHover, setAssocHover] = useState(false);
  const [assocPinned, setAssocPinned] = useState(false);
  const assocRef = useRef(null);
  const { pathname } = useLocation();
  const { visibility } = useVisibility();

  const assocOpen = assocHover || assocPinned;

  const visibleAssocLinks = ASSOCIATION_LINKS.filter(
    (item) => !item.pageKey || visibility.pages[item.pageKey] !== false
  );

  const isAssocRouteActive = visibleAssocLinks.some(
    (item) => pathname === item.to || pathname.startsWith(`${item.to}/`)
  );

  useEffect(() => {
    setDrawerOpen(false);
    setAssocHover(false);
    setAssocPinned(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setAssocHover(false);
        setAssocPinned(false);
      }
    };
    const onPointerDown = (e) => {
      if (assocRef.current && !assocRef.current.contains(e.target)) {
        setAssocHover(false);
        setAssocPinned(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, []);

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center h-10 px-2.5 xl:px-3 text-sm font-medium whitespace-nowrap border-b-2 transition-[color,border-color] duration-150 ease-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
      isActive
        ? 'border-accent text-ink font-semibold'
        : 'border-transparent text-muted hover:text-ink hover:border-accent'
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 bg-surface border-b border-border shadow-soft">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-20 flex items-center justify-between gap-3 sm:gap-4">
          {/* CIVISTA Logo + Name */}
          <Link
            to="/"
            aria-label={ASSOCIATION_FULL_NAME}
            className="flex items-center gap-2.5 sm:gap-3 shrink-0 group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <BrandLogo className="h-8 w-8 sm:h-10 sm:w-10 rounded-lg sm:rounded-xl" />
            <div className="leading-tight">
              <span className="block text-base sm:text-lg font-bold text-ink tracking-tight group-hover:text-accent-deep transition-colors duration-150 ease-smooth">
                {ASSOCIATION_NAME}
              </span>
              <span className="block text-[11px] sm:text-xs font-medium text-muted">
                {COLLEGE_SHORT_NAME}
              </span>
            </div>
          </Link>

          {/* Horizontal Menu: Home, Labs, Tech Fest, Association (dropdown), Gallery, Notices, About Us */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2.5" aria-label="Primary">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>

            {visibility.pages.labs !== false && (
              <NavLink to="/labs" className={navLinkClass}>
                Labs
              </NavLink>
            )}

            {visibility.pages.techfest !== false && (
              <NavLink to="/techfest" end className={navLinkClass}>
                Tech Fest
              </NavLink>
            )}

            {visibleAssocLinks.length > 0 && (
              <div
                ref={assocRef}
                className="relative"
                onMouseEnter={() => setAssocHover(true)}
                onMouseLeave={() => setAssocHover(false)}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (assocPinned) {
                      setAssocPinned(false);
                      setAssocHover(false);
                    } else {
                      setAssocPinned(true);
                    }
                  }}
                  aria-haspopup="menu"
                  aria-expanded={assocOpen}
                  className={`inline-flex items-center gap-1.5 h-10 px-2.5 xl:px-3 text-sm font-medium whitespace-nowrap border-b-2 transition-[color,border-color] duration-150 ease-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    isAssocRouteActive || assocOpen
                      ? 'border-accent text-ink font-semibold'
                      : 'border-transparent text-muted hover:text-ink hover:border-accent'
                  }`}
                >
                  <span>Association</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-150 ${assocOpen ? 'rotate-180' : ''}`}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>

                {assocOpen && (
                  /* Invisible top padding bridges cursor path between button and menu card */
                  <div className="absolute left-0 top-full pt-2 w-60 z-50">
                    <div
                      role="menu"
                      aria-label="Association menu"
                      className="rounded-xl bg-surface border border-border shadow-soft py-1.5"
                    >
                      {visibleAssocLinks.map((item) => (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          role="menuitem"
                          className={({ isActive }) =>
                            `block px-4 py-2 text-sm transition-colors duration-150 ${
                              isActive
                                ? 'bg-accent/20 text-ink font-semibold'
                                : 'text-ink hover:bg-bg hover:text-accent-deep'
                            }`
                          }
                        >
                          {item.label}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {visibility.pages.gallery !== false && (
              <NavLink to="/gallery" className={navLinkClass}>
                Gallery
              </NavLink>
            )}

            {visibility.pages.notices !== false && (
              <NavLink to="/notices" className={navLinkClass}>
                Notices
              </NavLink>
            )}

            {visibility.pages.about !== false && (
              <NavLink to="/about" className={navLinkClass}>
                About Us
              </NavLink>
            )}
          </nav>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center h-9 w-9 sm:h-10 sm:w-10 rounded-lg sm:rounded-xl border border-border bg-surface text-ink hover:border-accent transition-colors duration-150 ease-smooth shrink-0"
            aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
          >
            {drawerOpen ? (
              <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Drawer rendered outside <header> above sticky chrome and isolated card stacks */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-[70] flex">
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            className="relative z-10 w-full max-w-xs ml-auto bg-surface border-l border-border h-full overflow-y-auto p-4 flex flex-col gap-1"
          >
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-border">
              <div className="flex items-center gap-2.5">
                <BrandLogo className="h-8 w-8 rounded-lg" />
                <span className="text-sm font-bold text-ink">{ASSOCIATION_NAME}</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex items-center justify-center h-9 w-9 rounded-lg border border-border text-ink"
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `inline-flex items-center h-10 px-3 rounded-xl text-sm font-medium ${
                  isActive ? 'bg-accent text-ink font-semibold' : 'text-ink hover:bg-bg'
                }`
              }
            >
              Home
            </NavLink>

            {visibility.pages.labs !== false && (
              <NavLink
                to="/labs"
                className={({ isActive }) =>
                  `inline-flex items-center h-10 px-3 rounded-xl text-sm font-medium ${
                    isActive ? 'bg-accent text-ink font-semibold' : 'text-ink hover:bg-bg'
                  }`
                }
              >
                Labs
              </NavLink>
            )}

            {visibility.pages.techfest !== false && (
              <NavLink
                to="/techfest"
                end
                className={({ isActive }) =>
                  `inline-flex items-center h-10 px-3 rounded-xl text-sm font-medium ${
                    isActive ? 'bg-accent text-ink font-semibold' : 'text-ink hover:bg-bg'
                  }`
                }
              >
                Tech Fest
              </NavLink>
            )}

            {visibility.pages.gallery !== false && (
              <NavLink
                to="/gallery"
                className={({ isActive }) =>
                  `inline-flex items-center h-10 px-3 rounded-xl text-sm font-medium ${
                    isActive ? 'bg-accent text-ink font-semibold' : 'text-ink hover:bg-bg'
                  }`
                }
              >
                Gallery
              </NavLink>
            )}

            {visibility.pages.notices !== false && (
              <NavLink
                to="/notices"
                className={({ isActive }) =>
                  `inline-flex items-center h-10 px-3 rounded-xl text-sm font-medium ${
                    isActive ? 'bg-accent text-ink font-semibold' : 'text-ink hover:bg-bg'
                  }`
                }
              >
                Notices
              </NavLink>
            )}

            {visibility.pages.about !== false && (
              <NavLink
                to="/about"
                className={({ isActive }) =>
                  `inline-flex items-center h-10 px-3 rounded-xl text-sm font-medium ${
                    isActive ? 'bg-accent text-ink font-semibold' : 'text-ink hover:bg-bg'
                  }`
                }
              >
                About Us
              </NavLink>
            )}

            {visibleAssocLinks.length > 0 && (
              <div className="mt-2 pt-2 border-t border-border space-y-1">
                <p className="px-3 py-1 text-xs font-semibold text-accent-deep">Association</p>
                {visibleAssocLinks.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `inline-flex w-full items-center h-9 px-3 rounded-xl text-sm ${
                        isActive
                          ? 'bg-accent text-ink font-semibold'
                          : 'text-muted hover:text-ink hover:bg-bg'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            )}

            {visibility.homeSections.infosphere !== false && (
              <div className="mt-3 pt-3 border-t border-border">
                <a
                  href={INFOSPHERE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between h-10 px-3 rounded-xl border border-border bg-bg text-sm font-medium text-ink hover:border-accent transition-colors duration-150"
                >
                  <span>Study Materials (Infosphere)</span>
                  <ExternalLink className="h-4 w-4 text-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
                </a>
              </div>
            )}
          </nav>
        </div>
      )}
    </>
  );
}
