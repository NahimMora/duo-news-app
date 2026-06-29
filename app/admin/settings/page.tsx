import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function AdminSettingsPage() {
  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-3xl font-heading font-bold text-text-primary mb-2">
          Ajustes
        </h1>
        <p className="text-text-secondary">
          Configura valores editoriales y notificaciones.
        </p>
      </div>

      <Card className="bg-background-secondary border-gray-800">
        <CardHeader>
          <CardTitle className="text-text-primary">Valores editoriales</CardTitle>
          <CardDescription className="text-text-tertiary">
            Aplica valores por defecto a nuevos artículos.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="defaultAuthor" className="text-text-primary">
              Autor por defecto
            </Label>
            <Input
              id="defaultAuthor"
              placeholder="Equipo editorial"
              className="bg-background-tertiary border-gray-700 text-text-primary"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="defaultCategory" className="text-text-primary">
              Categoría por defecto
            </Label>
            <Input
              id="defaultCategory"
              placeholder="Tecnología"
              className="bg-background-tertiary border-gray-700 text-text-primary"
            />
          </div>
          <Button className="bg-accent-red hover:bg-accent-redDark text-white">Guardar</Button>
        </CardContent>
      </Card>

      <Card className="bg-background-secondary border-gray-800">
        <CardHeader>
          <CardTitle className="text-text-primary">Notificaciones</CardTitle>
          <CardDescription className="text-text-tertiary">
            Controla cómo se entregan las alertas al equipo.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-text-secondary text-sm">
          <div className="flex items-center justify-between border border-gray-800 rounded-lg p-3">
            <span>Alertas por correo para aprobaciones de última hora</span>
            <span className="text-green-400">Activado</span>
          </div>
          <div className="flex items-center justify-between border border-gray-800 rounded-lg p-3">
            <span>Resumen semanal de rendimiento</span>
            <span className="text-green-400">Activado</span>
          </div>
          <div className="flex items-center justify-between border border-gray-800 rounded-lg p-3">
            <span>Recordatorios editoriales diarios</span>
            <span className="text-text-tertiary">Desactivado</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
