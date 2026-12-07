import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  BookOpen,
  Compass,
  FileText,
  GitCompare,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  User,
  Users,
  Wheat,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import type { TranslationKey } from '../i18n/translations';
import LanguageSwitcher from './LanguageSwitcher';

interface DashboardLayoutProps {
  children: ReactNode;
  role: 'farmer' | 'admin';
  breadcrumb?: string;
}

const FARMER_NAV: { to: string; key: TranslationKey; icon: typeof LayoutDashboard; end?: boolean }[] = [
  { to: '/farmer', key: 'sideOverview', icon: LayoutDashboard, end: true },
  { to: '/farmer/recommend', key: 'sideRecommend', icon: Sparkles },
  { to: '/farmer/history', key: 'sideHistory', icon: History },
  { to: '/farmer/crops', key: 'sideExplore', icon: Compass },
  { to: '/farmer/compare', key: 'sideCompare', icon: GitCompare },
  { to: '/farmer/guidance', key: 'sideGuidance', icon: BookOpen },
  { to: '/farmer/profile', key: 'sideProfile', icon: User },
];

const ADMIN_NAV: { to: string; key: TranslationKey; icon: typeof LayoutDashboard; end?: boolean }[] = [
  { to: '/admin', key: 'sideOverview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', key: 'sideUsers', icon: Users },
  { to: '/admin/crops', key: 'sideCrops', icon: Wheat },
  { to: '/admin/analytics', key: 'sideAnalytics', icon: BarChart3 },
  { to: '/admin/activity', key: 'sideActivity', icon: Activity },
  { to: '/admin/reports', key: 'sideReports', icon: FileText },
  { to: '/admin/settings', key: 'sideSettings', icon: Settings },
];

export default function DashboardLayout({ children, role, breadcrumb }: DashboardLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const items = role === 'admin' ? ADMIN_NAV : FARMER_NAV;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderSidebar = () => (
    <div className="flex h-full flex-col bg-forest-950 text-white">
      <div className="flex items-center justify-between border-b border-forest-900 px-5 py-4">
        <Link to="/" className="font-display text-lg font-bold tracking-tight text-white">
          {t('brandName')}
        </Link>
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-forest-200 hover:bg-forest-900 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-5 pt-4 pb-2">
        <p className="text-xs font-medium text-forest-200">
          {role === 'admin' ? t('adminWorkspace') : t('farmerWorkspace')}
        </p>
      </div>

      <nav aria-label="Dashboard navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-sprout-600 text-white'
                    : 'text-forest-100/85 hover:bg-forest-900 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t(item.key)}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-forest-900 p-4">
        <div className="mb-3 px-1">
          <p className="truncate text-sm font-semibold text-white">{user?.full_name}</p>
          <p className="truncate text-xs text-forest-200">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-forest-800 px-3 py-2 text-xs font-semibold text-forest-100 transition hover:bg-forest-900"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>{t('navSignOut')}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-cream-50">
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">
        <div className="fixed inset-y-0 left-0 w-64">{renderSidebar()}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0">{renderSidebar()}</div>
          <button
            type="button"
            aria-label="Close navigation overlay"
            onClick={() => setMobileOpen(false)}
            className="flex-1 bg-black/50"
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-cream-200 bg-white px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open sidebar navigation"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-700 hover:bg-cream-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="truncate text-sm font-medium text-slate-600">
              {role === 'admin' ? t('roleAdmin') : t('roleFarmer')}
              {breadcrumb ? ` / ${breadcrumb}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <LanguageSwitcher compact />
            <Link to="/" className="hidden whitespace-nowrap text-xs font-medium text-slate-600 hover:text-forest-800 sm:inline">
              {t('navPublicSite')}
            </Link>
            {role === 'farmer' && (
              <Link
                to="/farmer/recommend"
                className="whitespace-nowrap shrink-0 rounded-lg bg-forest-800 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-forest-700"
              >
                {t('navNewPrediction')}
              </Link>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
