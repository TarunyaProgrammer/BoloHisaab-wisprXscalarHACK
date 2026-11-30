import { useCallback, useEffect, useState } from 'react';
import type { Product } from '@shared/index';
import { api } from '../api/client';
import { Dialog } from '../components/Dialog';
import { IconPlus } from '../components/Icons';
import { useToast } from '../components/Toast';

export function Products() {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [unit, setUnit] = useState('piece');
  const [unitPrice, setUnitPrice] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getProducts();
      setProducts(data);
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Unable to load products.',
        'error',
      );
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(unitPrice);
    if (!name.trim() || !Number.isFinite(price) || price <= 0) {
      toast('Enter a valid product name and selling price.', 'warning');
      return;
    }
    setSaving(true);
    try {
      await api.createProduct({
        name: name.trim(),
        sku: sku.trim() || null,
        unit: unit.trim() || 'piece',
        unit_price: price,
        description: description.trim() || null,
      });
      toast('Product added successfully.', 'success');
      setModalOpen(false);
      setName('');
      setSku('');
      setUnit('piece');
      setUnitPrice('');
      setDescription('');
      void load();
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Failed to create product.',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-5 md:p-8 max-w-5xl mx-auto space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-[var(--text-muted)]">
            Workspace <span className="mx-1.5">/</span> Products
          </div>
          <h1 className="font-editorial text-3xl text-[var(--text-primary)] mt-1">
            Product Catalogue
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--brand-hover)] active:scale-[0.98]"
        >
          <IconPlus className="h-3.5 w-3.5" />
          <span>Add Product</span>
        </button>
      </header>

      {loading ? (
        <div className="space-y-2.5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-[var(--radius-md)] animate-shimmer border border-[var(--border-hairline)]" />
          ))}
        </div>
      ) : (
        <div className="editorial-card overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">SKU</th>
                <th className="px-4 py-3 font-medium">Unit</th>
                <th className="px-4 py-3 text-right font-medium">GST</th>
                <th className="px-5 py-3 text-right font-medium">Selling Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-[var(--bg-base)]/60">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-[var(--text-primary)]">
                      {p.name}
                    </div>
                    {p.description && (
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {p.description}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-mono-nums text-[var(--text-secondary)]">
                    {p.sku || '—'}
                  </td>
                  <td className="px-4 py-3.5 text-[var(--text-secondary)]">
                    {p.unit}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono-nums text-[var(--text-secondary)]">
                    {Math.round((p.tax_rate ?? 0.18) * 100)}%
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono-nums font-semibold text-[var(--text-primary)]">
                    ₹{p.unit_price.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Product"
        subtitle="Historical invoices keep their original price even if catalogue prices change"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreate} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-medium text-[var(--text-primary)] mb-1">
              Product Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Copper Wire 90m Roll"
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] px-3 py-2 text-xs focus:border-[var(--brand)] focus:bg-[var(--bg-card)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-[var(--text-primary)] mb-1">
                Selling Price (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                placeholder="1250"
                className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] px-3 py-2 text-xs font-mono-nums focus:border-[var(--brand)] focus:bg-[var(--bg-card)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-medium text-[var(--text-primary)] mb-1">
                Unit
              </label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="piece / box / roll"
                className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] px-3 py-2 text-xs focus:border-[var(--brand)] focus:bg-[var(--bg-card)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-[var(--text-primary)] mb-1">
              SKU (optional)
            </label>
            <input
              type="text"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="ELEC-CW-90"
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] px-3 py-2 text-xs font-mono-nums focus:border-[var(--brand)] focus:bg-[var(--bg-card)] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-medium text-[var(--text-primary)] mb-1">
              Description (optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="FR insulated copper wire"
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] px-3 py-2 text-xs focus:border-[var(--brand)] focus:bg-[var(--bg-card)] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] px-3.5 py-2 font-medium text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-[var(--radius-sm)] bg-[var(--brand)] px-4 py-2 font-semibold text-white hover:bg-[var(--brand-hover)] disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
