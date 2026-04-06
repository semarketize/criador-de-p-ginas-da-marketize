import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Globe, Check } from 'lucide-react';

const plannedFeatures = [
  'Conectar o seu domínio próprio (ex: meusite.com)',
  'Certificado SSL automático (HTTPS)',
  'Página raiz configurável por domínio',
  'Suporte a subdomínios (ex: blog.meusite.com)',
];

export default function DomainSettings() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <CardTitle className="text-lg">Domínio Personalizado</CardTitle>
          <Badge variant="secondary" className="gap-1.5 text-xs">
            <Globe className="h-3 w-3" />
            Em Breve
          </Badge>
        </div>
        <CardDescription>
          Em breve poderá conectar o seu próprio domínio às suas páginas publicadas, com SSL automático e configuração simplificada.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <p className="text-sm font-medium text-foreground">Funcionalidades previstas:</p>
          <ul className="space-y-2">
            {plannedFeatures.map((feature) => (
              <li key={feature} className="flex items-start gap-2 text-sm text-muted-foreground">
                <Check className="h-4 w-4 mt-0.5 text-primary/50 shrink-0" />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-border pt-6 opacity-50 pointer-events-none select-none space-y-4">
          <div className="space-y-2">
            <Label>Domínio</Label>
            <Input placeholder="meusite.com" disabled />
          </div>
          <Button disabled>Guardar domínio</Button>
        </div>
      </CardContent>
    </Card>
  );
}
