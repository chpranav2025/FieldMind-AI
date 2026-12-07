import { useEffect, useState, type FormEvent } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';

interface SettingEntry {
  value: string;
  description: string | null;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();
  const { t } = useLanguage();

  useEffect(() => {
    apiRequest<Record<string, SettingEntry>>('/admin/settings')
      .then((data) => {
        const flat: Record<string, string> = {};
        for (const [k, v] of Object.entries(data)) {
          flat[k] = v.value;
        }
        setSettings(flat);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/admin/settings', { method: 'PUT', body: { settings } });
      showToast(t('saveConfig'));
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout role="admin" breadcrumb={t('sideSettings')}>
      <h1 className="font-display text-2xl font-bold text-forest-950">{t('settingsTitle')}</h1>
      <p className="mt-1 text-sm text-slate-600">{t('settingsSub')}</p>

      {loading ? (
        <div className="mt-6 h-64 max-w-xl animate-pulse rounded-xl border border-cream-200 bg-white" />
      ) : (
        <form onSubmit={handleSave} className="mt-6 max-w-xl space-y-5 rounded-xl border border-cream-200 bg-white p-6">
          <div>
            <label htmlFor="set-name" className="block text-xs font-semibold text-slate-700">
              {t('platformDisplayName')}
            </label>
            <input
              id="set-name"
              value={settings.site_name || ''}
              onChange={(e) => setSettings({ ...settings, site_name: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div>
            <label htmlFor="set-reg" className="block text-xs font-semibold text-slate-700">
              {t('farmerRegAccess')}
            </label>
            <select
              id="set-reg"
              value={settings.allow_registration || 'true'}
              onChange={(e) => setSettings({ ...settings, allow_registration: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            >
              <option value="true">{t('enabled')}</option>
              <option value="false">{t('disabled')}</option>
            </select>
          </div>

          <div>
            <label htmlFor="set-thresh" className="block text-xs font-semibold text-slate-700">
              {t('minConfThreshold')}
            </label>
            <input
              id="set-thresh"
              type="number"
              step="0.05"
              min="0"
              max="1"
              value={settings.confidence_threshold || '0.50'}
              onChange={(e) => setSettings({ ...settings, confidence_threshold: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 font-mono text-sm tabular-nums outline-none focus:border-forest-700"
            />
          </div>

          <div>
            <label htmlFor="set-maint" className="block text-xs font-semibold text-slate-700">
              {t('maintenanceMode')}
            </label>
            <select
              id="set-maint"
              value={settings.maintenance_mode || 'false'}
              onChange={(e) => setSettings({ ...settings, maintenance_mode: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            >
              <option value="false">{t('maintOff')}</option>
              <option value="true">{t('maintOn')}</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-forest-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-700 disabled:opacity-60"
          >
            {saving ? t('saving') : t('saveConfig')}
          </button>
        </form>
      )}
    </DashboardLayout>
  );
}
