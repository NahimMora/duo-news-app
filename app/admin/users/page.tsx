'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Edit, Trash2, Search, Mail } from 'lucide-react';
import { Timestamp } from '@/components/shared/Timestamp';
import Link from 'next/link';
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

export default function AdminUsersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch(`${getBaseUrl()}/api/admin/users`, {
          headers: { 'x-admin-key': getAdminApiKey() },
        });
        if (!res.ok) {
          setError('No se pudieron cargar los usuarios');
          setLoading(false);
          return;
        }
        const data = await res.json();
        setUsers(data.data ?? []);
      } catch (err) {
        setError('No se pudieron cargar los usuarios');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const filteredUsers = useMemo(
    () =>
      users.filter(
        (user) =>
          user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.role.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [users, searchQuery]
  );

  const roleLabels: Record<string, string> = {
    admin: 'Administrador',
    viewer: 'Lector',
  };

  const statusLabels: Record<string, string> = {
    active: 'Activo',
    inactive: 'Inactivo',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-text-primary mb-2">
            Administrar usuarios
          </h1>
          <p className="text-text-secondary">Gestiona miembros del equipo y permisos</p>
        </div>
      </div>

      {/* Search */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-tertiary" />
          <Input
            placeholder="Buscar por nombre, correo o rol..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-background-secondary border-gray-800 text-text-primary"
          />
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-background-secondary border border-gray-800 rounded-lg p-4">
          <p className="text-text-tertiary text-sm">Usuarios totales</p>
          <p className="text-2xl font-bold text-text-primary mt-1">{users.length}</p>
        </div>
        <div className="bg-background-secondary border border-gray-800 rounded-lg p-4">
          <p className="text-text-tertiary text-sm">Administradores</p>
          <p className="text-2xl font-bold text-text-primary mt-1">
            {users.filter((u) => u.role === 'admin').length}
          </p>
        </div>
        <div className="bg-background-secondary border border-gray-800 rounded-lg p-4">
          <p className="text-text-tertiary text-sm">Lectores</p>
          <p className="text-2xl font-bold text-text-primary mt-1">
            {users.filter((u) => u.role === 'viewer').length}
          </p>
        </div>
        <div className="bg-background-secondary border border-gray-800 rounded-lg p-4">
          <p className="text-text-tertiary text-sm">Activos</p>
          <p className="text-2xl font-bold text-text-primary mt-1">
            {users.filter((u) => u.status === 'active').length}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-background-secondary border border-gray-800 rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-gray-800 hover:bg-background-tertiary">
              <TableHead className="text-text-primary">Usuario</TableHead>
              <TableHead className="text-text-primary">Correo</TableHead>
              <TableHead className="text-text-primary">Rol</TableHead>
              <TableHead className="text-text-primary">Estado</TableHead>
              <TableHead className="text-text-primary">Último acceso</TableHead>
              <TableHead className="text-text-primary text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow className="border-gray-800">
                <TableCell colSpan={6} className="text-text-secondary">
                  Cargando usuarios...
                </TableCell>
              </TableRow>
            ) : error ? (
              <TableRow className="border-gray-800">
                <TableCell colSpan={6} className="text-text-secondary">
                  {error}
                </TableCell>
              </TableRow>
            ) : filteredUsers.length === 0 ? (
              <TableRow className="border-gray-800">
                <TableCell colSpan={6} className="text-text-secondary">
                  No hay usuarios que coincidan con la búsqueda.
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user) => (
              <TableRow key={user.id} className="border-gray-800">
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    {user.avatarUrl ? (
                      <Image
                        src={user.avatarUrl}
                        alt={user.name}
                        width={40}
                        height={40}
                        className="rounded-full"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-accent-red flex items-center justify-center text-white font-bold">
                        {user.name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <p className="text-text-primary font-semibold">{user.name}</p>
                      <p className="text-text-tertiary text-xs">ID: {user.id}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-text-secondary">
                    <Mail className="w-4 h-4" />
                    {user.email}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <select
                      value={user.role}
                      onChange={async (e) => {
                        const nextRole = e.target.value as ApiUser['role'];
                        setSaving((prev) => ({ ...prev, [user.id]: true }));
                        const res = await fetch(
                          `${getBaseUrl()}/api/admin/users/${user.id}`,
                          {
                            method: 'PATCH',
                            headers: {
                              'Content-Type': 'application/json',
                              'x-admin-key': getAdminApiKey(),
                            },
                            body: JSON.stringify({ role: nextRole }),
                          }
                        );
                        if (res.ok) {
                          const data = await res.json();
                          setUsers((prev) =>
                            prev.map((item) => (item.id === user.id ? data.data : item))
                          );
                        } else {
                          alert('No se pudo actualizar el rol.');
                        }
                        setSaving((prev) => ({ ...prev, [user.id]: false }));
                      }}
                      className="h-9 px-2 rounded-md border border-gray-700 bg-background-tertiary text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-red"
                    >
                      <option value="admin">{roleLabels.admin}</option>
                      <option value="viewer">{roleLabels.viewer}</option>
                    </select>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <select
                      value={user.status}
                      onChange={async (e) => {
                        const nextStatus = e.target.value as ApiUser['status'];
                        setSaving((prev) => ({ ...prev, [user.id]: true }));
                        const res = await fetch(
                          `${getBaseUrl()}/api/admin/users/${user.id}`,
                          {
                            method: 'PATCH',
                            headers: {
                              'Content-Type': 'application/json',
                              'x-admin-key': getAdminApiKey(),
                            },
                            body: JSON.stringify({ status: nextStatus }),
                          }
                        );
                        if (res.ok) {
                          const data = await res.json();
                          setUsers((prev) =>
                            prev.map((item) => (item.id === user.id ? data.data : item))
                          );
                        } else {
                          alert('No se pudo actualizar el estado.');
                        }
                        setSaving((prev) => ({ ...prev, [user.id]: false }));
                      }}
                      className="h-9 px-2 rounded-md border border-gray-700 bg-background-tertiary text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-red"
                    >
                      <option value="active">{statusLabels.active}</option>
                      <option value="inactive">{statusLabels.inactive}</option>
                    </select>
                    {saving[user.id] && (
                      <span className="text-xs text-text-tertiary">Guardando...</span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-text-secondary">
                  {user.lastLogin ? (
                    <Timestamp date={new Date(user.lastLogin)} />
                  ) : (
                    <span className="text-text-tertiary">Nunca</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-blue-400 hover:text-blue-300"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Link href={`/admin/users/${user.id}/delete`}>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-accent-red hover:text-accent-redDark"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </TableCell>
              </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
