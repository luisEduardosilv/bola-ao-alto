# Deploy

O Bola ao Alto fica em dois lugares:

- **Frontend estático** no Cloudflare Pages (grátis, CDN global).
- **API + SQLite** no Railway, com um volume persistente.

O front chama a API pela URL definida em `frontend/js/config.js`. Em `localhost` ele continua
usando `/api`; em produção, usa o domínio do Railway.

## 1. Railway (backend)

1. Crie uma conta em <https://railway.com> usando o login do GitHub.
2. **New Project → Deploy from GitHub repo** e escolha `luisEduardosilv/bola-ao-alto`.
3. O Railway detecta o `Dockerfile` na raiz. Se pedir, confirme o builder **Dockerfile**.
4. No projeto, abra o **Command Palette** (`Ctrl/Cmd+K`) ou clique com o botão direito no canvas e
   escolha criar um volume; selecione o serviço e use o mount path **`/data`**. Em algumas versões
   da interface ele também aparece em **Settings → Volumes**.
5. Em **Variables**, adicione:

   | Variável | Valor |
   | --- | --- |
   | `RACHA_DB` | `/data/racha.db` |

6. Em **Settings → Networking → Generate Domain**, copie a URL `https://…up.railway.app`.
7. Abra `https://SUA-URL.up.railway.app/api/saude`. Deve responder um JSON com 8 jogadores e
   4 rachas (o banco é criado e populado no primeiro boot).

O plano Free permite **1 projeto com até 3 serviços**, **0,5 GB de volume** e **US$ 5 de crédito
por mês**. O serviço dorme depois de 5–10 minutos sem tráfego; a primeira requisição acorda ele.

## 2. Frontend no Cloudflare Pages

1. Antes de criar o Pages, coloque a URL do Railway em `frontend/js/config.js`:

   ```js
   export const API_BASE = local ? '/api' : 'https://SUA-URL.up.railway.app/api';
   ```

   Faça commit e push dessa alteração.

2. Crie uma conta em <https://dash.cloudflare.com> e vá em **Workers & Pages → Create → Pages →
   Connect to Git**.
3. Selecione o repositório `bola-ao-alto`.
4. Configure:
   - **Framework preset:** None
   - **Build command:** deixe vazio
   - **Build output directory:** `frontend`
5. Clique em **Save and Deploy**. A URL fica no formato `https://bola-ao-alto.pages.dev`.

Abra a URL do Pages: a lista de rachas deve carregar. Se aparecer “Não foi possível falar com o
servidor”, confira a URL em `config.js` e teste `/api/saude` direto no navegador.

## Atualizações

- `git push` na `main` → o Railway refaz a imagem e o Cloudflare Pages refaz o front.
- O volume em `/data` mantém o SQLite entre deploys, restarts e o sono do plano Free.
- O schema tem migrações no boot; faça um backup do `racha.db` antes de mudanças de modelo.

## Free e custos

| Item | Custo |
| --- | --- |
| Cloudflare Pages (front) | US$ 0 |
| Railway Free (API + volume 0,5 GB) | US$ 0, com sono quando ocioso |
| Railway Hobby (sempre ligado, 50 projetos) | US$ 5/mês |

## Observações

- O Railway Free só permite **um projeto**. Para outro backend no mesmo projeto, use um dos
  serviços restantes; fronts não ocupam serviço no Railway.
- Não há login: em um domínio público, qualquer pessoa pode editar o elenco e os rachas. Para
  portfólio, tudo bem; se for usar de verdade, coloque uma proteção antes.
- Se o backend demorar na primeira chamada, é o serviço acordando. As chamadas seguintes são
  rápidas enquanto ele estiver ativo.
