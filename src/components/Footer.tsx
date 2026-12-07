import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="border-t border-cream-200 bg-forest-950 text-cream-100">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <p className="font-display text-lg font-bold text-white">{t('brandName')}</p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-forest-200">
            {t('footerDesc')}
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">{t('footerPlatform')}</p>
          <ul className="mt-3 space-y-2 text-sm text-forest-200">
            <li>
              <Link to="/" className="hover:text-white">
                {t('navHome')}
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-white">
                {t('footerMethodology')}
              </Link>
            </li>
            <li>
              <Link to="/crops" className="hover:text-white">
                {t('navCatalog')}
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">{t('footerWorkspace')}</p>
          <ul className="mt-3 space-y-2 text-sm text-forest-200">
            <li>
              <Link to="/login" className="hover:text-white">
                {t('navSignIn')}
              </Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-white">
                {t('footerFarmerReg')}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-forest-900 py-4 text-center text-xs text-forest-200/70">
        {t('footerCopyright', { year: new Date().getFullYear() })}
      </div>
    </footer>
  );
}
