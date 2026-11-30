import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useToast } from '../components/Toast';

export function Settings() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('BoloHisaab Electricals');
  const [address, setAddress] = useState('');
  const [gstin, setGstin] = useState('');
  const [taxRate, setTaxRate] = useState('18');
  const [voiceLang, setVoiceLang] = useState('hi-IN');

  useEffect(() => {
    api
      .getSettings()
      .then((s) => {
        setName(s.name);
        setAddress(s.address ?? '');
        setGstin(s.gstin ?? '');
        setTaxRate(String(Math.round(s.default_tax_rate * 100)));
        setVoiceLang(s.voice_lang);
      })
      .catch(() => {
        toast('Unable to load business settings.', 'error');
      })
      .finally(() => setLoading(false));
  }, [toast]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateSettings({
        name: name.trim(),
        address: address.trim() || null,
        gstin: gstin.trim() || null,
        default_tax_rate: Number(taxRate) / 100,
        voice_lang: voiceLang,
      });
      toast('Business settings saved.', 'success');
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Failed to save settings.',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-5 md:p-8 max-w-3xl mx-auto space-y-6">
      <header>
        <div className="text-xs text-[var(--text-muted)]">
          Workspace <span className="mx-1.5">/</span> Settings
        </div>
        <h1 className="font-editorial text-3xl text-[var(--text-primary)] mt-1">
          Business &amp; Voice Preferences
        </h1>
      </header>

      {loading ? (
        <div className="h-64 rounded-[var(--radius-lg)] animate-shimmer border border-[var(--border-hairline)]" />
      ) : (
        <form onSubmit={handleSave} className="editorial-card p-6 space-y-4 text-xs">
          <div>
            <label className="block font-medium text-[var(--text-primary)] mb-1">
              Business Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] px-3.5 py-2 text-xs focus:border-[var(--brand)] focus:bg-[var(--bg-card)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-[var(--text-primary)] mb-1">
                GSTIN
              </label>
              <input
                type="text"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] px-3.5 py-2 text-xs font-mono-nums focus:border-[var(--brand)] focus:bg-[var(--bg-card)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-medium text-[var(--text-primary)] mb-1">
                Default GST Rate (%)
              </label>
              <select
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
                className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] px-3.5 py-2 text-xs focus:border-[var(--brand)] focus:bg-[var(--bg-card)] focus:outline-none"
              >
                <option value="0">0% (Exempt)</option>
                <option value="5">5%</option>
                <option value="12">12%</option>
                <option value="18">18%</option>
                <option value="28">28%</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-medium text-[var(--text-primary)] mb-1">
              Business Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] px-3.5 py-2 text-xs focus:border-[var(--brand)] focus:bg-[var(--bg-card)] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-medium text-[var(--text-primary)] mb-1">
              Primary Voice Recognition Language
            </label>
            <select
              value={voiceLang}
              onChange={(e) => setVoiceLang(e.target.value)}
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] px-3.5 py-2 text-xs focus:border-[var(--brand)] focus:bg-[var(--bg-card)] focus:outline-none"
            >
              <option value="hi-IN">Hindi / Hinglish (hi-IN)</option>
              <option value="en-IN">Indian English (en-IN)</option>
            </select>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
              Choose English for English-first speech. Choose Hindi / Hinglish for Hindi or mixed-language speech. The browser provides speech recognition and available spoken voices vary by device.
            </p>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-[var(--radius-sm)] bg-[var(--ink-solid)] px-5 py-2 font-semibold text-white transition hover:bg-[var(--ink-hover)] disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
