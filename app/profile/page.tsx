'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ProfilePage() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <div className="container mx-auto px-4 py-12">
        <p className="text-text-secondary">Cargando perfil...</p>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="container mx-auto px-4 py-12 space-y-4">
        <h1 className="text-3xl font-heading font-bold text-text-primary">Perfil</h1>
        <p className="text-text-secondary">Necesitas iniciar sesión para ver tu perfil.</p>
        <Link href="/login">
          <Button className="bg-accent-red hover:bg-accent-redDark text-white">
            Ir a iniciar sesión
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <Card className="bg-background-secondary border-gray-800 max-w-xl">
        <CardHeader>
          <CardTitle className="text-text-primary">Tu perfil</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-text-secondary">
            <span className="text-text-tertiary">Nombre:</span> {session.user.name}
          </p>
          <p className="text-text-secondary">
            <span className="text-text-tertiary">Correo:</span> {session.user.email}
          </p>
          <p className="text-text-secondary">
            <span className="text-text-tertiary">Rol:</span>{' '}
            {session.user.role === 'admin' ? 'Administrador' : 'Lector'}
          </p>
          <div className="pt-4">
            <Button
              type="button"
              variant="outline"
              className="border-gray-700 text-text-primary"
              onClick={() => signOut({ callbackUrl: '/' })}
            >
              Cerrar sesión
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
