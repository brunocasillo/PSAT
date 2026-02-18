# Configurar deploy na Vercel

## 1. Subir o projeto no Git (se ainda não fez)

### 1.1 Criar repositório no GitHub
- Acesse [github.com/new](https://github.com/new)
- Nome do repositório: por exemplo `PSAT` ou `psat-app`
- **Não** marque "Add a README" (o projeto já tem arquivos)
- Clique em **Create repository**

### 1.2 Conectar e dar push
No terminal, na pasta do projeto:

```bash
git add .
git commit -m "Initial commit: Next.js PSAT app with Neon and auth"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/SEU_REPO.git
git push -u origin main
```

(Substitua `SEU_USUARIO` e `SEU_REPO` pelo seu usuário e nome do repositório.)

---

## 2. Importar o projeto na Vercel

1. Acesse [vercel.com](https://vercel.com) e faça login (pode usar conta GitHub).
2. Clique em **Add New…** → **Project**.
3. Na lista **Import Git Repository**, escolha o repositório do projeto (ex.: `SEU_USUARIO/PSAT`).
   - Se não aparecer, clique em **Import** em “Import third-party Git repository” e conecte o GitHub se pedir.
4. Depois de selecionar o repo, a Vercel mostra a configuração:
   - **Framework Preset:** Next.js (deve detectar sozinho).
   - **Root Directory:** deixe em branco (raiz do repo).
   - **Build Command:** `next build` (padrão).
   - **Output Directory:** padrão.
   - **Install Command:** `npm install` (padrão).

---

## 3. Variáveis de ambiente (importante)

Antes de clicar em **Deploy**, vá em **Environment Variables** e adicione:

| Nome | Valor | Observação |
|------|--------|------------|
| `DATABASE_URL` | Sua connection string do Neon | No Neon: Project → Connection string (pooled). Copie e cole. |
| `NEXTAUTH_SECRET` | Uma string longa e aleatória | Pode gerar com: `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Deixe em branco na primeira vez | Depois do primeiro deploy, volte e preencha com a URL do app (ex.: `https://psat-xxx.vercel.app`) |

- Marque para **Production**, **Preview** e **Development** (ou pelo menos Production).
- Salve e clique em **Deploy**.

---

## 4. Depois do primeiro deploy

1. A Vercel vai te dar uma URL (ex.: `https://psat-abc123.vercel.app`).
2. No projeto na Vercel: **Settings** → **Environment Variables**.
3. Edite `NEXTAUTH_URL` e coloque exatamente essa URL (com `https://`).
4. Faça um **Redeploy** (Deployments → ⋮ no último deploy → Redeploy) para o NextAuth usar a URL correta.

---

## 5. Resumo

- **Git:** projeto commitado e pushed no GitHub (ou GitLab/Bitbucket).
- **Vercel:** importar o repo como Project, configurar as 3 variáveis e fazer deploy.
- **Neon:** usar a connection string **pooled** no `DATABASE_URL` (recomendado para serverless).

Se algo falhar no build, confira o log na Vercel (Deployments → clique no deploy → Building) e verifique se `DATABASE_URL` e `NEXTAUTH_SECRET` estão preenchidos.
