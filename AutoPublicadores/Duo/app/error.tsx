'use client';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      <h2 className="text-2xl font-heading font-bold text-text-primary mb-4">
        Algo salió mal
      </h2>
      <p className="text-text-tertiary mb-8">
        El sitio está en mantenimiento. Volvé en unos minutos.
      </p>
      <button
        onClick={reset}
        className="px-6 py-2 rounded bg-accent-red text-white font-semibold hover:bg-accent-redDark transition-colors"
      >
        Reintentar
      </button>
    </div>
  );
}
