# PWA – Instalar no celular

O app está configurado como **Progressive Web App (PWA)**. No celular (ou no desktop), o usuário pode **adicionar à tela inicial** e abrir como um app.

## O que já está feito

- **Manifest** (`src/app/manifest.ts`): nome, descrição, cores, ícones, `display: standalone`.
- **Metadata no layout**: `themeColor`, `appleWebApp`, viewport para mobile.
- **Middleware**: rotas `/manifest.webmanifest` e `/icon-*` liberadas (para funcionar na tela de login).

## Ícones obrigatórios

Para o “Adicionar à tela inicial” funcionar corretamente, coloque estes arquivos na pasta **`public/`**:

| Arquivo        | Tamanho  | Uso                    |
|----------------|----------|------------------------|
| `icon-192.png` | 192×192  | Manifest e Android     |
| `icon-512.png` | 512×512  | Manifest (splash)      |

**Como gerar:** use um favicon/icon generator e exporte 192 e 512, ou crie uma arte única e redimensione:

- [PWA Asset Generator](https://www.pwabuilder.com/imageGenerator)
- [RealFaviconGenerator](https://realfavicongenerator.net/) (gera vários tamanhos a partir de uma imagem)

Sem esses arquivos, o manifest ainda funciona, mas o sistema pode usar um ícone genérico ou dar aviso.

## Como o usuário instala

### Android (Chrome)
- Abrir o site → menu (⋮) → **“Adicionar à tela inicial”** ou **“Instalar app”**.

### iPhone / iPad (Safari)
- Abrir o site no Safari → botão **Compartilhar** (⎋) → **“Adicionar à Tela de Início”**.

### Desktop (Chrome/Edge)
- Ícone de instalação na barra de endereço ou menu → **“Instalar PSAT Study Club”**.

## Deploy (Vercel)

- O app precisa ser servido em **HTTPS** (a Vercel já faz isso).
- Depois do deploy, acesse a URL do projeto no celular e use o fluxo acima para instalar.

## Opcional: notificações e offline

- **Push notifications**: exige service worker (`public/sw.js`), VAPID keys e backend para enviar; dá para adicionar depois.
- **Offline**: exige service worker com cache (ex.: [Serwist](https://serwist.pages.dev/) com Next.js). Por enquanto o PWA foca em **instalação e tema**, não em uso offline.
