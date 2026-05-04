import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, Copy, Check, Trash2, Key } from "lucide-react";
import { toast } from "sonner";

const PROJECT_REF = import.meta.env.VITE_SUPABASE_PROJECT_ID as string;
const FUNCTIONS_BASE = `https://${PROJECT_REF}.supabase.co/functions/v1`;

type ApiKey = {
  id: string;
  name: string;
  key_prefix: string;
  last_used_at: string | null;
  revoked_at: string | null;
  created_at: string;
};

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function generateKey(): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < bytes.length; i++) out += chars[bytes[i] % chars.length];
  return `mktz_${out}`;
}

function CopyBtn({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="gap-2"
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copiado" : "Copiar"}
    </Button>
  );
}

export default function IntegrationsSettings() {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [newKey, setNewKey] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("external_api_keys")
      .select("id, name, key_prefix, last_used_at, revoked_at, created_at")
      .order("created_at", { ascending: false });
    setLoading(false);
    if (error) toast.error("Erro ao carregar chaves: " + error.message);
    else setKeys((data || []) as ApiKey[]);
  };

  useEffect(() => { load(); }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    const { data: userRes } = await supabase.auth.getUser();
    const userId = userRes.user?.id;
    if (!userId) { setGenerating(false); toast.error("Sessão inválida"); return; }
    const key = generateKey();
    const hash = await sha256Hex(key);
    const prefix = key.slice(0, 12);
    const { error } = await supabase.from("external_api_keys").insert({
      user_id: userId,
      name: "Marketize",
      key_hash: hash,
      key_prefix: prefix,
      scopes: ["read:summary"],
    });
    setGenerating(false);
    if (error) { toast.error("Erro: " + error.message); return; }
    setNewKey(key);
    load();
  };

  const handleRevoke = async (id: string) => {
    const { error } = await supabase
      .from("external_api_keys")
      .update({ revoked_at: new Date().toISOString() })
      .eq("id", id);
    if (error) toast.error("Erro: " + error.message);
    else { toast.success("Chave revogada"); load(); }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Marketize</CardTitle>
          <CardDescription>
            Conecte esta aplicação ao Marketize para sincronizar páginas, leads e visitas.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">URL do endpoint</Label>
            <div className="flex gap-2">
              <Input value={FUNCTIONS_BASE} readOnly className="bg-muted/50 font-mono text-xs" />
              <CopyBtn value={FUNCTIONS_BASE} />
            </div>
            <p className="text-xs text-muted-foreground">
              No Marketize: <strong>Configurações → Meus apps → Agendatize → Conectar</strong>. Cole esta URL e a chave gerada.
            </p>
          </div>

          <Button onClick={handleGenerate} disabled={generating} className="gap-2">
            {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Key className="h-4 w-4" />}
            Gerar API key
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Chaves emitidas</CardTitle>
          <CardDescription>Apenas o prefixo é mostrado. Revogue chaves comprometidas imediatamente.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
          ) : keys.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">Ainda não gerou nenhuma chave.</p>
          ) : (
            <div className="space-y-2">
              {keys.map((k) => (
                <div key={k.id} className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{k.name}</span>
                      {k.revoked_at && <span className="text-xs text-destructive">revogada</span>}
                    </div>
                    <div className="text-xs text-muted-foreground font-mono">{k.key_prefix}…</div>
                    <div className="text-xs text-muted-foreground">
                      Último uso: {k.last_used_at ? new Date(k.last_used_at).toLocaleString() : "nunca"}
                    </div>
                  </div>
                  {!k.revoked_at && (
                    <Button variant="ghost" size="sm" onClick={() => handleRevoke(k.id)} className="gap-1.5 text-destructive hover:text-destructive">
                      <Trash2 className="h-3.5 w-3.5" />
                      Revogar
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!newKey} onOpenChange={(open) => !open && setNewKey(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>A sua nova API key</DialogTitle>
            <DialogDescription>
              Esta chave só será mostrada <strong>uma vez</strong>. Copie e guarde-a em local seguro.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <div className="flex gap-2">
              <Input value={newKey || ""} readOnly className="font-mono text-xs" />
              {newKey && <CopyBtn value={newKey} />}
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setNewKey(null)}>Já copiei, fechar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
