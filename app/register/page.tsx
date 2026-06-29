'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });

    if (!res.ok) {
      const err = await res.json();
      const message =
        err.error?.formErrors?.[0] ?? err.error ?? 'No se pudo registrar.';
      setError(message);
      setLoading(false);
      return;
    }

    const signInResult = await signIn('credentials', {
      redirect: false,
      email,
      password,
    });

    setLoading(false);

    if (signInResult?.error) {
      router.push('/login');
      return;
    }

    router.push('/profile');
  };

  return (
    <div className="container mx-auto px-4 py-12 flex justify-center">
      <Card className="w-full max-w-md bg-background-secondary border-gray-800">
        <CardHeader>
          <CardTitle className="text-2xl font-heading text-text-primary">
            Crear cuenta
          </CardTitle>
          <p className="text-text-secondary text-sm">
            Únete para comentar y guardar tus noticias favoritas.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Button
              type="button"
              className="w-full bg-background-tertiary text-text-primary border border-gray-700 hover:bg-background-tertiary/70"
              onClick={() => signIn('google', { callbackUrl: '/profile' })}
            >
              <Mail className="w-4 h-4 mr-2" />
              Registrarse con Google
            </Button>
          </div>

          <div className="flex items-center gap-3 text-text-tertiary text-xs">
            <div className="h-px flex-1 bg-gray-800" />
            o
            <div className="h-px flex-1 bg-gray-800" />
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-text-primary">
                Nombre completo
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tu nombre"
                required
                className="bg-background-tertiary border-gray-700 text-text-primary"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-text-primary">
                Correo
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                required
                className="bg-background-tertiary border-gray-700 text-text-primary"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-text-primary">
                Contraseña
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                required
                className="bg-background-tertiary border-gray-700 text-text-primary"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-text-primary">
                Repetir contraseña
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirma tu contraseña"
                required
                className="bg-background-tertiary border-gray-700 text-text-primary"
              />
            </div>

            {error && <p className="text-sm text-red-400">{error}</p>}

            <Button
              type="submit"
              className="w-full bg-accent-red hover:bg-accent-redDark text-white"
              disabled={loading}
            >
              {loading ? 'Creando cuenta...' : 'Crear cuenta'}
            </Button>
          </form>

          <p className="text-sm text-text-secondary text-center">
            ¿Ya tienes cuenta?{' '}
            <Link href="/login" className="text-accent-red hover:text-accent-redDark">
              Inicia sesión
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
