'use client';

import { useEffect, useState } from 'react';
import { getAdminApiKey, getBaseUrl } from '@/lib/api';
import { MetricItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const categoryOptions = [
  { value: 'market', label: 'Mercados' },
  { value: 'interest', label: 'Datos de interés' },
];

interface MetricDraft {
  label: string;
  value: string;
  change?: string;
  unit?: string;
  category: 'market' | 'interest';
  order: number;
  isActive: boolean;
  sourceUrl?: string;
}

function MetricRow({
  metric,
  onSave,
  onDelete,
}: {
  metric: MetricItem;
  onSave: (id: string, data: MetricDraft) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [draft, setDraft] = useState<MetricDraft>({
    label: metric.label,
    value: metric.value,
    change: metric.change ?? '',
    unit: metric.unit ?? '',
    category: metric.category,
    order: metric.order ?? 0,
    isActive: metric.isActive ?? true,
    sourceUrl: metric.sourceUrl ?? '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft({
      label: metric.label,
      value: metric.value,
      change: metric.change ?? '',
      unit: metric.unit ?? '',
      category: metric.category,
      order: metric.order ?? 0,
      isActive: metric.isActive ?? true,
      sourceUrl: metric.sourceUrl ?? '',
    });
  }, [metric]);

  return (
    <div className="rounded-lg border border-gray-800 bg-background-secondary/70 p-4 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-text-secondary">Etiqueta</Label>
          <Input
            value={draft.label}
            onChange={(e) => setDraft({ ...draft, label: e.target.value })}
            className="bg-background-tertiary border-gray-700 text-text-primary"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-text-secondary">Valor</Label>
          <Input
            value={draft.value}
            onChange={(e) => setDraft({ ...draft, value: e.target.value })}
            className="bg-background-tertiary border-gray-700 text-text-primary"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-text-secondary">Variación</Label>
          <Input
            value={draft.change ?? ''}
            onChange={(e) => setDraft({ ...draft, change: e.target.value })}
            className="bg-background-tertiary border-gray-700 text-text-primary"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-text-secondary">Unidad</Label>
          <Input
            value={draft.unit ?? ''}
            onChange={(e) => setDraft({ ...draft, unit: e.target.value })}
            className="bg-background-tertiary border-gray-700 text-text-primary"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-text-secondary">Categoría</Label>
          <select
            value={draft.category}
            onChange={(e) =>
              setDraft({ ...draft, category: e.target.value as MetricDraft['category'] })
            }
            className="w-full h-10 rounded-md border border-gray-700 bg-background-tertiary text-text-primary px-3"
          >
            {categoryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label className="text-text-secondary">Orden</Label>
          <Input
            type="number"
            value={draft.order}
            onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) })}
            className="bg-background-tertiary border-gray-700 text-text-primary"
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label className="text-text-secondary">Fuente (URL)</Label>
          <Input
            value={draft.sourceUrl ?? ''}
            onChange={(e) => setDraft({ ...draft, sourceUrl: e.target.value })}
            className="bg-background-tertiary border-gray-700 text-text-primary"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm text-text-secondary">
          <input
            type="checkbox"
            checked={draft.isActive}
            onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })}
            className="w-4 h-4 rounded border-gray-700 bg-background-tertiary text-accent-red"
          />
          Visible en el sitio
        </label>
        <div className="flex gap-2">
          <Button
            type="button"
            disabled={saving}
            className="bg-accent-red hover:bg-accent-redDark text-white"
            onClick={async () => {
              setSaving(true);
              await onSave(metric.id, draft);
              setSaving(false);
            }}
          >
            {saving ? 'Guardando...' : 'Guardar'}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="border-gray-700 text-text-secondary"
            onClick={() => onDelete(metric.id)}
          >
            Eliminar
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function AdminMetricsPage() {
  const [metrics, setMetrics] = useState<MetricItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<MetricDraft>({
    label: '',
    value: '',
    change: '',
    unit: '',
    category: 'market',
    order: 0,
    isActive: true,
    sourceUrl: '',
  });

  const fetchMetrics = async () => {
    const res = await fetch(`${getBaseUrl()}/api/admin/metrics`, {
      headers: { 'x-admin-key': getAdminApiKey() },
    });
    if (res.ok) {
      const data = await res.json();
      setMetrics(data.data ?? []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const handleCreate = async () => {
    if (!form.label || !form.value) {
      alert('Completa la etiqueta y el valor.');
      return;
    }

    const res = await fetch(`${getBaseUrl()}/api/admin/metrics`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-key': getAdminApiKey(),
      },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      const err = await res.json();
      alert(err.error ?? 'No se pudo crear el indicador.');
      return;
    }

    setForm({
      label: '',
      value: '',
      change: '',
      unit: '',
      category: 'market',
      order: 0,
      isActive: true,
      sourceUrl: '',
    });
    fetchMetrics();
  };

  const handleUpdate = async (id: string, data: MetricDraft) => {
    const res = await fetch(`${getBaseUrl()}/api/admin/metrics/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-key': getAdminApiKey(),
      },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json();
      alert(err.error ?? 'No se pudo actualizar el indicador.');
      return;
    }

    const payload = await res.json();
    setMetrics((prev) => prev.map((item) => (item.id === id ? payload.data : item)));
  };

  const handleDelete = async (id: string) => {
    const confirmDelete = confirm('¿Eliminar este indicador?');
    if (!confirmDelete) return;
    const res = await fetch(`${getBaseUrl()}/api/admin/metrics/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-key': getAdminApiKey() },
    });
    if (!res.ok) {
      const err = await res.json();
      alert(err.error ?? 'No se pudo eliminar el indicador.');
      return;
    }
    setMetrics((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-bold text-text-primary mb-2">
          Indicadores
        </h1>
        <p className="text-text-secondary">
          Administra los datos de mercados y la información de interés.
        </p>
      </div>

      <Card className="bg-background-secondary border-gray-800">
        <CardHeader>
          <CardTitle className="text-text-primary">Nuevo indicador</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-text-secondary">Etiqueta</Label>
              <Input
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                className="bg-background-tertiary border-gray-700 text-text-primary"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-text-secondary">Valor</Label>
              <Input
                value={form.value}
                onChange={(e) => setForm({ ...form, value: e.target.value })}
                className="bg-background-tertiary border-gray-700 text-text-primary"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-text-secondary">Variación</Label>
              <Input
                value={form.change ?? ''}
                onChange={(e) => setForm({ ...form, change: e.target.value })}
                className="bg-background-tertiary border-gray-700 text-text-primary"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-text-secondary">Unidad</Label>
              <Input
                value={form.unit ?? ''}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className="bg-background-tertiary border-gray-700 text-text-primary"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-text-secondary">Categoría</Label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as MetricDraft['category'] })
                }
                className="w-full h-10 rounded-md border border-gray-700 bg-background-tertiary text-text-primary px-3"
              >
                {categoryOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label className="text-text-secondary">Orden</Label>
              <Input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className="bg-background-tertiary border-gray-700 text-text-primary"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label className="text-text-secondary">Fuente (URL)</Label>
              <Input
                value={form.sourceUrl ?? ''}
                onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })}
                className="bg-background-tertiary border-gray-700 text-text-primary"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-text-secondary">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="w-4 h-4 rounded border-gray-700 bg-background-tertiary text-accent-red"
            />
            Visible en el sitio
          </label>

          <Button className="bg-accent-red hover:bg-accent-redDark text-white" onClick={handleCreate}>
            Crear indicador
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-xl font-heading font-semibold text-text-primary">Listado</h2>
        {loading ? (
          <p className="text-text-secondary">Cargando indicadores...</p>
        ) : metrics.length === 0 ? (
          <p className="text-text-tertiary">Aún no hay indicadores cargados.</p>
        ) : (
          <div className="space-y-4">
            {metrics.map((metric) => (
              <MetricRow
                key={metric.id}
                metric={metric}
                onSave={handleUpdate}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
