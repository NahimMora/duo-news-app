'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getAdminApiKey, getBaseUrl } from '@/lib/api';

interface ApiUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'viewer';
  status: 'active' | 'inactive';
  avatarUrl?: string | null;
  createdAt: string;
  lastLogin?: string | null;
}

export default function DeleteUserPage() {
  const router = useRouter();
  const params = useParams();
  const userId = Array.isArray(params?.id) ? params?.id[0] : params?.id;

  const [user, setUser] = useState<ApiUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const roleLabels: Record<string, string> = {
    admin: 'Administrador',
    viewer: 'Lector',
  };

  useEffect(() => {
    const fetchUser = async () => {
      if (!userId) return;
      try {
        const res = await fetch(`${getBaseUrl()}/api/admin/users/${userId}`, {
          headers: { 'x-admin-key': getAdminApiKey() },
        });
        if (!res.ok) {
          setNotFound(true);
          setLoading(false);
          return;
        }
        const data = await res.json();
        setUser(data.data ?? null);
      } catch (error) {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [userId]);

  const handleDelete = async () => {
    try {
      const res = await fetch(`${getBaseUrl()}/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { 'x-admin-key': getAdminApiKey() },
      });
      if (!res.ok) {
        const err = await res.json();
        alert(`Error: ${err.error ?? 'No se pudo eliminar'}`);
        return;
      }
      alert('¡Usuario eliminado con éxito!');
      router.push('/admin/users');
    } catch (error) {
      console.error(error);
      alert('Error al eliminar el usuario');
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-heading font-bold text-text-primary">Cargando...</h1>
        <p className="text-text-secondary">Obteniendo datos del usuario.</p>
      </div>
    );
  }

  if (notFound || !user) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-heading font-bold text-text-primary">
          Usuario no encontrado
        </h1>
        <p className="text-text-secondary">
          No pudimos encontrar este usuario. Puede haber sido eliminado o movido.
        </p>
        <Link href="/admin/users">
          <Button className="bg-accent-red hover:bg-accent-redDark text-white">
            Volver a usuarios
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-heading font-bold text-text-primary">
          Eliminar usuario
        </h1>
        <p className="text-text-secondary">
          Esta acción es permanente. Revisa el usuario antes de eliminar.
        </p>
      </div>

      <Card className="bg-background-secondary border-gray-800">
        <CardHeader>
          <CardTitle className="text-text-primary">{user.name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            {user.avatarUrl ? (
              <Image
                src={user.avatarUrl}
                alt={user.name}
                width={64}
                height={64}
                className="rounded-full"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-accent-red flex items-center justify-center text-white text-xl font-bold">
                {user.name.charAt(0)}
              </div>
            )}
            <div className="space-y-1">
              <p className="text-text-secondary">{user.email}</p>
              <p className="text-text-tertiary text-sm">
                Rol: {roleLabels[user.role] ?? user.role}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-4">
        <Button
          onClick={handleDelete}
          className="bg-accent-red hover:bg-accent-redDark text-white"
        >
          Confirmar eliminación
        </Button>
        <Link href="/admin/users">
          <Button variant="ghost" className="text-text-secondary">
            Cancelar
          </Button>
        </Link>
      </div>
    </div>
  );
}
