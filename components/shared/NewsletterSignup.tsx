'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getBaseUrl, getPublicApiKey } from '@/lib/api';
import { cn } from '@/lib/utils';

interface NewsletterSignupProps {
  className?: string;
  compact?: boolean;
}

export function NewsletterSignup({ className, compact = false }: NewsletterSignupProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email) return;

    setStatus('loading');
    setMessage('');

    try {
      const res = await fetch(`${getBaseUrl()}/api/public/newsletter`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': getPublicApiKey(),
        },
        body: JSON.stringify({ name: name.trim() || undefined, email: email.trim() }),
      });

      if (!res.ok) {
        const err = await res.json();
        const fallback = typeof err.error == 'string' ? err.error : 'No se pudo suscribir.';
        setMessage(fallback);
        setStatus('error');
        return;
      }

      setStatus('success');
      setMessage('¡Gracias! Te enviaremos el resumen diario.');
      setName('');
      setEmail('');
    } catch (error) {
      setStatus('error');
      setMessage('No se pudo suscribir. Intenta nuevamente.');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'rounded-xl border border-gray-800 bg-background-secondary/80 p-6 space-y-4',
        className
      )}
    >
      <div className="space-y-1">
        <h3 className="text-lg font-heading font-semibold text-text-primary">
          Newsletter Duo Noticias
        </h3>
        <p className="text-sm text-text-secondary">
          Recibe los titulares clave y análisis directo en tu email.
        </p>
      </div>

      {!compact && (
        <Input
          placeholder="Tu nombre"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="bg-background-tertiary border-gray-700 text-text-primary"
        />
      )}
      <Input
        type="email"
        placeholder="tu@correo.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
        className="bg-background-tertiary border-gray-700 text-text-primary"
      />

      <Button
        type="submit"
        disabled={status === 'loading'}
        className="w-full bg-accent-red hover:bg-accent-redDark text-white"
      >
        {status === 'loading' ? 'Enviando...' : 'Suscribirme'}
      </Button>

      {message && (
        <p
          className={cn(
            'text-xs',
            status === 'success' ? 'text-green-400' : 'text-red-400'
          )}
        >
          {message}
        </p>
      )}
    </form>
  );
}
