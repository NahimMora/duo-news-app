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

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const result = await signIn('credentials', {
      redirect: false,
      email,
      password,
    });
    setLoading(false);

    if (result?.error) {
      setError('Credenciales incorrectas o usuario inactivo.');
      return;
    }

    router.push('/profile');
  };

  return (
    <div className="container mx-auto px-4 py-12 flex justify-center">
      <Card className="w-full max-w-md bg-background-secondary border-gray-800">
        <CardHeader>
          <CardTitle className="text-2xl font-heading text-text-primary">Ingresar</CardTitle>
          <p className="text-text-secondary text-sm">
            Accede con tu cuenta para comentar y administrar noticias.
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
              Continuar con Google
            </Button>
          </div>

          <div className="flex items-center gap-3 text-text-tertiary text-xs">
            <div className="h-px flex-1 bg-gray-800" />
            o
            <div className="h-px flex-1 bg-gray-800" />
          </div>

          <form onSubmit={handleEmailLogin} className="space-y-4">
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
                placeholder="Tu contraseña"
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
              {loading ? 'Ingresando...' : 'Ingresar'}
            </Button>
          </form>

          <p className="text-sm text-text-secondary text-center">
            ¿No tienes cuenta?{' '}
            <Link href="/register" className="text-accent-red hover:text-accent-redDark">
              Regístrate
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
