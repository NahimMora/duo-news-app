'use client';

import { useEffect, useState } from 'react';
import { getAdminApiKey, getBaseUrl } from '@/lib/api';
import { AdSlot as AdSlotType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const placementOptions = [
  { value: 'header', label: 'Banner superior' },
  { value: 'sidebar', label: 'Columna lateral' },
  { value: 'inline', label: 'Inline' },
  { value: 'footer', label: 'Footer' },
];

interface AdDraft {
  name: string;
  placement: 'header' | 'sidebar' | 'inline' | 'footer';
  provider: 'custom' | 'google';
  imageUrl?: string;
  linkUrl?: string;
  html?: string;
  googleSlot?: string;
  googleFormat?: string;
  googleResponsive?: boolean;
  order: number;
  isActive: boolean;
}

function AdRow({
  ad,
  onSave,
  onDelete,
}: {
  ad: AdSlotType;
  onSave: (id: string, data: AdDraft) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [draft, setDraft] = useState<AdDraft>({
    name: ad.name,
    placement: ad.placement,
    provider: ad.provider ?? 'custom',
    imageUrl: ad.imageUrl ?? '',
    linkUrl: ad.linkUrl ?? '',
    html: ad.html ?? '',
    googleSlot: ad.googleSlot ?? '',
    googleFormat: ad.googleFormat ?? 'auto',
    googleResponsive: ad.googleResponsive ?? true,
    order: ad.order ?? 0,
    isActive: ad.isActive ?? true,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft({
      name: ad.name,
      placement: ad.placement,
      provider: ad.provider ?? 'custom',
      imageUrl: ad.imageUrl ?? '',
      linkUrl: ad.linkUrl ?? '',
      html: ad.html ?? '',
      googleSlot: ad.googleSlot ?? '',
      googleFormat: ad.googleFormat ?? 'auto',
      googleResponsive: ad.googleResponsive ?? true,
      order: ad.order ?? 0,
      isActive: ad.isActive ?? true,
    });
  }, [ad]);

  return (
    <div className="rounded-lg border border-gray-800 bg-background-secondary/70 p-4 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-text-secondary">Nombre</Label>
          <Input
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            className="bg-background-tertiary border-gray-700 text-text-primary"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-text-secondary">Ubicación</Label>
          <select
            value={draft.placement}
            onChange={(e) =>
              setDraft({ ...draft, placement: e.target.value as AdDraft['placement'] })
            }
            className="w-full h-10 rounded-md border border-gray-700 bg-background-tertiary text-text-primary px-3"
          >
            {placementOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label className="text-text-secondary">Proveedor</Label>
          <select
            value={draft.provider}
            onChange={(e) =>
              setDraft({ ...draft, provider: e.target.value as AdDraft['provider'] })
            }
            className="w-full h-10 rounded-md border border-gray-700 bg-background-tertiary text-text-primary px-3"
          >
            <option value="custom">Imagen/HTML</option>
            <option value="google">Google AdSense</option>
          </select>
        </div>
        {draft.provider === 'google' ? (
          <>
            <div className="space-y-2 md:col-span-2">
              <Label className="text-text-secondary">Slot de AdSense</Label>
              <Input
                value={draft.googleSlot ?? ''}
                onChange={(e) => setDraft({ ...draft, googleSlot: e.target.value })}
                className="bg-background-tertiary border-gray-700 text-text-primary"
                placeholder="data-ad-slot"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-text-secondary">Formato</Label>
              <Input
                value={draft.googleFormat ?? 'auto'}
                onChange={(e) => setDraft({ ...draft, googleFormat: e.target.value })}
                className="bg-background-tertiary border-gray-700 text-text-primary"
                placeholder="auto"
              />
            </div>
            <div className="flex items-center gap-2 text-sm text-text-secondary">
              <input
                type="checkbox"
                checked={draft.googleResponsive ?? true}
                onChange={(e) =>
                  setDraft({ ...draft, googleResponsive: e.target.checked })
                }
                className="w-4 h-4 rounded border-gray-700 bg-background-tertiary text-accent-red"
              />
              Responsive
            </div>
          </>
        ) : (
          <>
            <div className="space-y-2 md:col-span-2">
              <Label className="text-text-secondary">Imagen (URL)</Label>
              <Input
                value={draft.imageUrl ?? ''}
                onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
                className="bg-background-tertiary border-gray-700 text-text-primary"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label className="text-text-secondary">Link (URL)</Label>
              <Input
                value={draft.linkUrl ?? ''}
                onChange={(e) => setDraft({ ...draft, linkUrl: e.target.value })}
                className="bg-background-tertiary border-gray-700 text-text-primary"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label className="text-text-secondary">HTML embebido (opcional)</Label>
              <Input
                value={draft.html ?? ''}
                onChange={(e) => setDraft({ ...draft, html: e.target.value })}
                className="bg-background-tertiary border-gray-700 text-text-primary"
                placeholder="<div>Tu script o bloque publicitario</div>"
              />
            </div>
          </>
        )}
        <div className="space-y-2">
          <Label className="text-text-secondary">Orden</Label>
          <Input
            type="number"
            value={draft.order}
            onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) })}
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
          Activo
        </label>
        <div className="flex gap-2">
          <Button
            type="button"
            disabled={saving}
            className="bg-accent-red hover:bg-accent-redDark text-white"
            onClick={async () => {
              setSaving(true);
              await onSave(ad.id, draft);
              setSaving(false);
            }}
          >
            {saving ? 'Guardando...' : 'Guardar'}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="border-gray-700 text-text-secondary"
            onClick={() => onDelete(ad.id)}
          >
            Eliminar
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function AdminAdsPage() {
  const [ads, setAds] = useState<AdSlotType[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<AdDraft>({
    name: '',
    placement: 'header',
    provider: 'custom',
    imageUrl: '',
    linkUrl: '',
    html: '',
    googleSlot: '',
    googleFormat: 'auto',
    googleResponsive: true,
    order: 0,
    isActive: true,
  });

  const fetchAds = async () => {
    const res = await fetch(`${getBaseUrl()}/api/admin/ads`, {
      headers: { 'x-admin-key': getAdminApiKey() },
    });
    if (res.ok) {
      const data = await res.json();
      setAds(data.data ?? []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAds();
  }, []);

  const handleCreate = async () => {
    if (!form.name) {
      alert('Completa el nombre del anuncio.');
      return;
    }
    if (form.provider === 'google' && !form.googleSlot) {
      alert('Completa el slot de AdSense.');
      return;
    }
    if (form.provider === 'custom' && !form.imageUrl && !form.html) {
      alert('Completa una imagen o HTML.');
      return;
    }

    const res = await fetch(`${getBaseUrl()}/api/admin/ads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-key': getAdminApiKey(),
      },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      const err = await res.json();
      alert(err.error ?? 'No se pudo crear el anuncio.');
      return;
    }

    setForm({
      name: '',
      placement: 'header',
      provider: 'custom',
      imageUrl: '',
      linkUrl: '',
      html: '',
      googleSlot: '',
      googleFormat: 'auto',
      googleResponsive: true,
      order: 0,
      isActive: true,
    });
    fetchAds();
  };

  const handleUpdate = async (id: string, data: AdDraft) => {
    const res = await fetch(`${getBaseUrl()}/api/admin/ads/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-key': getAdminApiKey(),
      },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json();
      alert(err.error ?? 'No se pudo actualizar el anuncio.');
      return;
    }

    const payload = await res.json();
    setAds((prev) => prev.map((item) => (item.id === id ? payload.data : item)));
  };

  const handleDelete = async (id: string) => {
    const confirmDelete = confirm('¿Eliminar este anuncio?');
    if (!confirmDelete) return;
    const res = await fetch(`${getBaseUrl()}/api/admin/ads/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-key': getAdminApiKey() },
    });
    if (!res.ok) {
      const err = await res.json();
      alert(err.error ?? 'No se pudo eliminar el anuncio.');
      return;
    }
    setAds((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-bold text-text-primary mb-2">Anuncios</h1>
        <p className="text-text-secondary">Gestiona espacios publicitarios del sitio.</p>
      </div>

      <Card className="bg-background-secondary border-gray-800">
        <CardHeader>
          <CardTitle className="text-text-primary">Nuevo anuncio</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-text-secondary">Nombre</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="bg-background-tertiary border-gray-700 text-text-primary"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-text-secondary">Ubicación</Label>
              <select
                value={form.placement}
                onChange={(e) =>
                  setForm({ ...form, placement: e.target.value as AdDraft['placement'] })
                }
                className="w-full h-10 rounded-md border border-gray-700 bg-background-tertiary text-text-primary px-3"
              >
                {placementOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label className="text-text-secondary">Proveedor</Label>
              <select
                value={form.provider}
                onChange={(e) =>
                  setForm({ ...form, provider: e.target.value as AdDraft['provider'] })
                }
                className="w-full h-10 rounded-md border border-gray-700 bg-background-tertiary text-text-primary px-3"
              >
                <option value="custom">Imagen/HTML</option>
                <option value="google">Google AdSense</option>
              </select>
            </div>
            {form.provider === 'google' ? (
              <>
                <div className="space-y-2 md:col-span-2">
                  <Label className="text-text-secondary">Slot de AdSense</Label>
                  <Input
                    value={form.googleSlot ?? ''}
                    onChange={(e) => setForm({ ...form, googleSlot: e.target.value })}
                    className="bg-background-tertiary border-gray-700 text-text-primary"
                    placeholder="data-ad-slot"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-text-secondary">Formato</Label>
                  <Input
                    value={form.googleFormat ?? 'auto'}
                    onChange={(e) => setForm({ ...form, googleFormat: e.target.value })}
                    className="bg-background-tertiary border-gray-700 text-text-primary"
                    placeholder="auto"
                  />
                </div>
                <div className="flex items-center gap-2 text-sm text-text-secondary">
                  <input
                    type="checkbox"
                    checked={form.googleResponsive ?? true}
                    onChange={(e) =>
                      setForm({ ...form, googleResponsive: e.target.checked })
                    }
                    className="w-4 h-4 rounded border-gray-700 bg-background-tertiary text-accent-red"
                  />
                  Responsive
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2 md:col-span-2">
                  <Label className="text-text-secondary">Imagen (URL)</Label>
                  <Input
                    value={form.imageUrl ?? ''}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    className="bg-background-tertiary border-gray-700 text-text-primary"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label className="text-text-secondary">Link (URL)</Label>
                  <Input
                    value={form.linkUrl ?? ''}
                    onChange={(e) => setForm({ ...form, linkUrl: e.target.value })}
                    className="bg-background-tertiary border-gray-700 text-text-primary"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label className="text-text-secondary">HTML embebido (opcional)</Label>
                  <Input
                    value={form.html ?? ''}
                    onChange={(e) => setForm({ ...form, html: e.target.value })}
                    className="bg-background-tertiary border-gray-700 text-text-primary"
                  />
                </div>
              </>
            )}
            <div className="space-y-2">
              <Label className="text-text-secondary">Orden</Label>
              <Input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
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
            Activo
          </label>

          <Button className="bg-accent-red hover:bg-accent-redDark text-white" onClick={handleCreate}>
            Crear anuncio
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-xl font-heading font-semibold text-text-primary">Listado</h2>
        {loading ? (
          <p className="text-text-secondary">Cargando anuncios...</p>
        ) : ads.length === 0 ? (
          <p className="text-text-tertiary">Aún no hay anuncios cargados.</p>
        ) : (
          <div className="space-y-4">
            {ads.map((ad) => (
              <AdRow key={ad.id} ad={ad} onSave={handleUpdate} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
