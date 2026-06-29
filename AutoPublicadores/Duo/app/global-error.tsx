'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="es">
      <body style={{ fontFamily: 'sans-serif', padding: '2rem', background: '#0a0a0a', color: '#fff' }}>
        <h2 style={{ color: '#ef4444' }}>Error del servidor</h2>
        <p style={{ color: '#9ca3af' }}>El sitio está en configuración.</p>
        {error.digest && (
          <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>
            Digest: <code>{error.digest}</code>
          </p>
        )}
        <button
          onClick={reset}
          style={{ marginTop: '1rem', padding: '0.5rem 1rem', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Reintentar
        </button>
      </body>
    </html>
  );
}
