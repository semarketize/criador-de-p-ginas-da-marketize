## Proteger segredos no GitHub

### Situação atual
- `.gitignore` **não** ignora ficheiros `.env`. Se o utilizador adicionar uma chave real ao `.env`, ela vai parar ao GitHub.
- O `.env` atual contém apenas valores **públicos** (`VITE_SUPABASE_PROJECT_ID`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`). Estes são seguros — a anon key é desenhada para ser exposta ao browser e está protegida por RLS.
- Não foram encontradas chaves privadas, `SERVICE_ROLE_KEY`, `sk_live`, nem PEM keys no código-fonte. Os segredos reais (`LOVABLE_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, etc.) estão no cofre de secrets do Lovable Cloud, **nunca** no código.

### O que vou alterar

Adicionar ao `.gitignore` padrões abrangentes para ficheiros sensíveis:

```
# Environment variables
.env
.env.*
!.env.example
*.env

# Secrets, keys & credentials
*.pem
*.key
*.cert
*.crt
*.p12
*.pfx
secrets/
.secrets
credentials.json
service-account*.json
*.private.json

# Cloud provider credentials
.aws/
.gcp/
.azure/
*-credentials.json

# Editor secrets
.vscode/settings.json
```

### Importante saber

1. **O `.env` é auto-gerado pelo Lovable.** Ao ignorá-lo, ele continua a existir localmente e na sandbox, mas não vai para o GitHub. Quem clonar o repo para hospedar fora do Lovable terá de recriar o `.env` manualmente — vou criar um `.env.example` com as chaves necessárias (sem valores) para servir de referência.

2. **Se o `.env` já foi commitado ao GitHub no passado**, adicioná-lo ao `.gitignore` agora **não o remove do histórico**. Para isso é preciso correr localmente:
   ```
   git rm --cached .env
   git commit -m "Remove .env from tracking"
   git push
   ```
   E para apagar do histórico completo (se já houve push), usar `git filter-repo` ou rotacionar as chaves expostas. Como o `.env` atual só tem a publishable key (pública por desenho), isto não é urgente — mas posso explicar o procedimento se quiseres.

3. **Os segredos reais nunca estiveram em risco** — ficam no cofre do Lovable Cloud e só são acessíveis às Edge Functions em runtime via `Deno.env.get()`.

### Ficheiros alterados
- `.gitignore` — adicionar padrões acima
- `.env.example` — criar (novo) com as chaves esperadas, sem valores
