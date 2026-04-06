

# Guardar Domínio Personalizado na Base de Dados

## Resumo
Criar uma tabela `custom_domains` para persistir domínios configurados pelo utilizador, com status de verificação. Atualizar o componente `DomainSettings` para carregar/guardar domínios e refletir o estado real.

## Alterações

### 1. Migração — Criar tabela `custom_domains`
```sql
CREATE TABLE public.custom_domains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  domain text NOT NULL,
  record_type text NOT NULL DEFAULT 'root', -- 'root' ou 'subdomain'
  status text NOT NULL DEFAULT 'pending',   -- pending, active, error
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(domain)
);

ALTER TABLE public.custom_domains ENABLE ROW LEVEL SECURITY;

-- RLS: utilizadores só veem/gerem os seus domínios
CREATE POLICY "Users can view own domains" ON public.custom_domains FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own domains" ON public.custom_domains FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own domains" ON public.custom_domains FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own domains" ON public.custom_domains FOR DELETE USING (auth.uid() = user_id);

-- Trigger para updated_at
CREATE TRIGGER update_custom_domains_updated_at
  BEFORE UPDATE ON public.custom_domains
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### 2. Hook `src/hooks/useDomains.ts`
- `useDomains()` — query que carrega todos os domínios do utilizador autenticado
- `useSaveDomain()` — mutation para inserir/atualizar (upsert por domínio)
- `useDeleteDomain()` — mutation para remover um domínio
- `useVerifyDomain()` — mutation que chama a edge function `verify-dns` e atualiza o status na tabela

### 3. `src/components/settings/DomainSettings.tsx` — Integrar persistência
- Ao montar, carregar domínios do utilizador via `useDomains()`
- Mostrar lista de domínios já guardados com status e ações (verificar, remover)
- Botão "Guardar domínio" que persiste na tabela via `useSaveDomain()`
- Botão "Verificar DNS" atualiza o status na BD após chamar a edge function
- Botão "Remover" para eliminar domínios guardados
- O formulário de input mantém-se para adicionar novos domínios

## Detalhes Técnicos
- Constraint `UNIQUE(domain)` evita duplicados globais
- RLS garante isolamento por utilizador
- Reutiliza o trigger `update_updated_at_column` já existente
- Componentes UI existentes: Card, Badge, Button, Table

