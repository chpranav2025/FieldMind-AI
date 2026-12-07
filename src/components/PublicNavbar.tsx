import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from './LanguageSwitcher';

export default function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const { t } = useLanguage();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap shrink-0 text-sm font-medium transition-colors ${
      isActive ? 'text-forest-800 underline underline-offset-8 decoration-2 decoration-sprout-600' : 'text-slate-600 hover:text-forest-800'
    }`;

  const dashboardHref = user?.role === 'admin' ? '/admin' : '/farmer';

  return (
    <header className="sticky top-0 z-40 border-b border-cream-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="font-display text-lg font-bold tracking-tight text-forest-900 whitespace-nowrap shrink-0">
          {t('brandName')}
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
          <NavLink to="/" end className={linkClass}>
            {t('navHome')}
          </NavLink>
          <NavLink to="/about" className={linkClass}>
            {t('navAbout')}
          </NavLink>
          <NavLink to="/crops" className={linkClass}>
            {t('navCatalog')}
          </NavLink>
          {!user && (
            <NavLink to="/register" className={linkClass}>
              {t('navRegister')}
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex shrink-0">
          <LanguageSwitcher />
          {user ? (
            <Link
              to={dashboardHref}
              className="whitespace-nowrap shrink-0 rounded-lg bg-forest-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-forest-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-700"
            >
              {t('navDashboard')}
            </Link>
          ) : (
            <Link
              to="/login"
              className="whitespace-nowrap shrink-0 rounded-lg bg-forest-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-forest-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-700"
            >
              {t('navSignIn')}
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <LanguageSwitcher compact />
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg p-2 text-slate-700 hover:bg-cream-100"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-cream-200 bg-white px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            <Link to="/" onClick={() => setMobileOpen(false)} className="py-1 text-sm font-medium text-slate-700">
              {t('navHome')}
            </Link>
            <Link to="/about" onClick={() => setMobileOpen(false)} className="py-1 text-sm font-medium text-slate-700">
              {t('navAbout')}
            </Link>
            <Link to="/crops" onClick={() => setMobileOpen(false)} className="py-1 text-sm font-medium text-slate-700">
              {t('navCatalog')}
            </Link>
            {user ? (
              <Link
                to={dashboardHref}
                onClick={() => setMobileOpen(false)}
                className="mt-1 rounded-lg bg-forest-800 px-4 py-2.5 text-center text-sm font-semibold text-white"
              >
                {t('navDashboard')}
              </Link>
            ) : (
              <>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="py-1 text-sm font-medium text-slate-700">
                  {t('navRegister')}
                </Link>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="mt-1 rounded-lg bg-forest-800 px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  {t('navSignIn')}
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
