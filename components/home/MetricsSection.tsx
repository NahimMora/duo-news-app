import { MetricItem } from '@/lib/types';
import { cn } from '@/lib/utils';

interface MetricsSectionProps {
  title: string;
  subtitle?: string;
  items: MetricItem[];
  className?: string;
}

function getChangeTone(change?: string | null) {
  if (!change) return 'text-text-tertiary';
  const trimmed = change.trim();
  if (trimmed.startsWith('-')) return 'text-red-400';
  if (trimmed.startsWith('+')) return 'text-green-400';
  return 'text-text-tertiary';
}

export function MetricsSection({ title, subtitle, items, className }: MetricsSectionProps) {
  return (
    <section className={cn('space-y-4', className)}>
      <div>
        <h2 className="text-2xl font-heading font-semibold text-text-primary">{title}</h2>
        {subtitle && <p className="text-sm text-text-secondary mt-1">{subtitle}</p>}
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-800 p-6 text-sm text-text-tertiary">
          No hay datos disponibles todavía.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const updatedAt = item.updatedAt ? new Date(item.updatedAt) : null;
            return (
              <div
                key={item.id}
                className="rounded-xl border border-gray-800 bg-background-secondary/80 p-4 shadow-md shadow-black/10"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm text-text-tertiary">{item.label}</p>
                  {item.change && (
                    <span className={cn('text-xs font-semibold', getChangeTone(item.change))}>
                      {item.change}
                    </span>
                  )}
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-2xl font-semibold text-text-primary">{item.value}</span>
                  {item.unit && <span className="text-xs text-text-tertiary">{item.unit}</span>}
                </div>
                {updatedAt && (
                  <p className="mt-3 text-xs text-text-tertiary">
                    Actualizado {updatedAt.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
