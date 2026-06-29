'use client';

import { useEffect, useState } from 'react';
import { getAdminApiKey, getBaseUrl } from '@/lib/api';
import { NewsletterSubscriber } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminNewsletterPage() {
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSubscribers = async () => {
    const res = await fetch(`${getBaseUrl()}/api/admin/newsletter`, {
      headers: { 'x-admin-key': getAdminApiKey() },
    });
    if (res.ok) {
      const data = await res.json();
      setSubscribers(data.data ?? []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSubscribers();
  }, []);

  const handleStatusChange = async (id: string, status: 'active' | 'unsubscribed') => {
    const res = await fetch(`${getBaseUrl()}/api/admin/newsletter/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-key': getAdminApiKey(),
      },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      const err = await res.json();
      alert(err.error ?? 'No se pudo actualizar el suscriptor.');
      return;
    }
    const payload = await res.json();
    setSubscribers((prev) => prev.map((item) => (item.id === id ? payload.data : item)));
  };

  const handleDelete = async (id: string) => {
    const confirmDelete = confirm('¿Eliminar este suscriptor?');
    if (!confirmDelete) return;
    const res = await fetch(`${getBaseUrl()}/api/admin/newsletter/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-key': getAdminApiKey() },
    });
    if (!res.ok) {
      const err = await res.json();
      alert(err.error ?? 'No se pudo eliminar el suscriptor.');
      return;
    }
    setSubscribers((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-bold text-text-primary mb-2">
          Newsletter
        </h1>
        <p className="text-text-secondary">Gestiona los suscriptores del newsletter.</p>
      </div>

      <Card className="bg-background-secondary border-gray-800">
        <CardHeader>
          <CardTitle className="text-text-primary">Suscriptores</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-text-secondary">Cargando suscriptores...</p>
          ) : subscribers.length === 0 ? (
            <p className="text-text-tertiary">Aún no hay suscriptores.</p>
          ) : (
            <div className="space-y-4">
              {subscribers.map((subscriber) => (
                <div
                  key={subscriber.id}
                  className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-lg border border-gray-800 p-4"
                >
                  <div className="space-y-1">
                    <p className="text-text-primary font-semibold">{subscriber.email}</p>
                    {subscriber.name && (
                      <p className="text-text-tertiary text-sm">{subscriber.name}</p>
                    )}
                    {subscriber.createdAt && (
                      <p className="text-text-tertiary text-xs">
                        Registrado: {new Date(subscriber.createdAt).toLocaleDateString('es-ES')}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      value={subscriber.status}
                      onChange={(e) =>
                        handleStatusChange(
                          subscriber.id,
                          e.target.value as 'active' | 'unsubscribed'
                        )
                      }
                      className="h-9 rounded-md border border-gray-700 bg-background-tertiary px-3 text-text-primary"
                    >
                      <option value="active">Activo</option>
                      <option value="unsubscribed">Desuscripto</option>
                    </select>
                    <Button
                      type="button"
                      variant="outline"
                      className="border-gray-700 text-text-secondary"
                      onClick={() => handleDelete(subscriber.id)}
                    >
                      Eliminar
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
