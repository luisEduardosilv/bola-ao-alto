# Roteiro de apresentação — Bola ao Alto

10 a 15 minutos: ~7 para o sistema, ~7 para a parte técnica. O que a avaliação cobra está
marcado com **[rubrica]**.

## Antes de começar

1. `cd backend && npm start` (deixe o terminal visível: o log mostra método, rota, status e tempo).
2. Abra <http://localhost:3000> e deixe o celular como roteador só se precisar (o app não usa internet).
3. Confira o banco com os dados de demonstração: `npm run seed -- --recriar`.

## Parte 1 — o sistema (≈ 7 min)

**1. O problema (1 min).** "O racha vive no grupo do WhatsApp: quem vai, quem leva bola, e no fim
ninguém sabe quem fez quantos pontos. O app junta convocação, times e scout em um lugar."

**2. As telas (2 min).** Rachas (lista), Jogadores (elenco com número da camisa, nível e posição,
com cabeçalhos ordenáveis), Ranking. No ranking, clique em **Posição** para agrupar armadores,
alas e pivôs e comparar pontos e tocos. Mostre o próximo racha (amanhã, times definidos) e um
encerrado: "dá para trocar qualquer um nos botões A/B; o sorteio é só um atalho — num deles deu
21 a 17".

**3. Demonstração leve (2 min).** Abra o racha, troque o time de alguém nos botões A/B e clique
em **Iniciar jogo**. Registre dois lances (cesta de 3 e um erro). Aponte: placar muda, cronômetro
corre, feed registra, e **Desfazer** remove o último. Mostre que no 3x3 os botões mudam para
**+2 / +1** (regra do formato) e que o racha tem **limites de pontos e de tempo valendo juntos**:
para no que chegar primeiro, a faixa aparece e os botões travam.

**4. Interface e responsividade (1 min) [rubrica].** Abra o modo responsivo (Ctrl+Shift+M) em
390 px: times empilhados, botões grandes, tabela do ranking com rótulos. Clique no botão de
**tema** no canto direito do topo e mostre o claro/escuro; a escolha fica salva.

**5. Acessibilidade (1 min) [rubrica].** Tab no primeiro elemento (skip link), HTML semântico
(`table` com `caption`, `section`, `nav`), erro de formulário com `aria-invalid` e foco, botões
com `aria-label` ("+3 para Luis"), contraste e `prefers-reduced-motion`. Auditoria: axe-core,
zero violações nas duas paletas.

## Parte 2 — demonstração técnica (≈ 7 min)

**Arquitetura (30 s).** "O navegador fala com o Express; o Express grava no SQLite. O front nunca
toca no banco — só na API, em JSON."

**1. CREATE [rubrica].** Jogadores → **Novo jogador** → nome, número, nível (1 a 5), posições → salvar.
"É um `POST /api/jogadores`; o servidor valida, devolve 201 e o id."

**2. READ [rubrica].** Recarregue (F5): o jogador continua lá. Abra `/api/jogadores` na outra aba
e mostre o JSON.

**3. UPDATE [rubrica].** Edite o nível desse jogador e salve. "Agora foi `PUT /api/jogadores/:id`,
200 na volta."

**4. DELETE [rubrica].** Exclua o jogador de teste. "`DELETE`, 204 sem corpo. As participações e
lances dele somem junto (ON DELETE CASCADE)."

**5. Código (2 min).** Nesta ordem:
| Arquivo | O que mostrar |
| --- | --- |
| `backend/server.js` | `express.json()`, montagem das rotas, middleware de erro |
| `backend/routes/rachas.js` | POST de evento: valida status, calcula pontos pelo formato |
| `backend/lib/sorteio.js` | a serpentina comentada (sorteio opcional) |
| `backend/db/schema.sql` | `CHECK` de nível/status, `UNIQUE`, `CASCADE` |
| `frontend/js/racha.js` | orquestra a página (`executar`, `desenhar`, ações); o resto está em `racha/` |
| `frontend/js/racha/scout.js` | `fetch` via `api.js`, `dataset` nos botões, `textContent` |
| `frontend/js/tema.js` | alterna `data-tema` no `<html>` e salva a escolha no `localStorage` |
| `frontend/css/estilos.css` | tema claro/escuro com variáveis, `@media (max-width: 900px)` |

**6. Fechamento (30 s).** "Com mais tempo: login, estatística por distância e exportar o jogo."

## Perguntas prováveis

**"Por que o placar não é uma coluna no banco?"** Porque ele é derivado dos lances: `SUM(pontos)`.
Assim desfazer um lance recalcula sozinho e não tem risco de placar dessincronizado.

**"E se dois clicarem ao mesmo tempo?"** O servidor valida status e time antes de gravar; o
cliente desabilita o botão durante a requisição. Para concorrência real, transação no banco.

**"Como o sorteio (opcional) equilibra?"** Ordena por nível e distribui A, B, B, A, A…; a soma
de cada time aparece na tela. O caminho normal é escolher os times à mão nos botões A/B.

**"Por que 3x3 vale 1 e 2?"** É a regra de meia quadra que você combinou: dentro do arco 1, fora 2.
O servidor calcula pelo `tipo` do racha — o cliente não manda o valor.

**"Onde ficam os dados?"** `backend/data/racha.db`, um arquivo. Apagar = banco vazio; o
`npm start` recria.

**"Como evita SQL injection / XSS?"** Consultas com `?` (valor separado do comando) e nenhum
`innerHTML` com dado da API — tudo por `textContent`.

## Checklist da entrega

- [ ] pasta completa com `package.json` e `README.md`;
- [ ] `npm install && npm start` em pasta limpa (teste antes);
- [ ] banco populado (`npm run seed -- --recriar`);
- [ ] a versão apresentada é a mesma entregue.
