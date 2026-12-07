# Bola ao Alto

[![Demo](https://img.shields.io/badge/demo-online-2ea44f)](https://bola-ao-alto.luiseduardosilva799.workers.dev/)
[![API](https://img.shields.io/badge/API-Railway-0B0D0E?logo=railway&logoColor=white)](https://bola-ao-alto-production.up.railway.app/api/saude)
[![Node.js](https://img.shields.io/badge/Node.js-22.13%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-node%3Asqlite-003B57?logo=sqlite&logoColor=white)
![WCAG](https://img.shields.io/badge/WCAG-2.1%20AA-005A9C)
![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-yellow)

**Chama a galera, monta os times e anota tudo.**

Aplicação web full stack para organizar o racha: cadastro de jogadores com nível, criação do
racha, convocação, **montagem dos times à mão** (o sorteio equilibrado é opcional) e um **scout
ao vivo** — cada arremesso (certo ou errado, dentro ou fora do arco), assistência e toco, com
placar e cronômetro.

![Tela de rachas](docs/capturas/rachas.png)

## O problema

Organizar racha vive no grupo do WhatsApp: quem vai, quem leva bola, e no fim ninguém sabe
direito quem fez quantos pontos nem como os times foram divididos. O Bola ao Alto resolve isso em
um lugar só: a lista de convocados, os times escolhidos na hora e o registro do jogo, que alimenta
um ranking por jogador.

## Funcionalidades

- **Jogadores** — CRUD com nome, **número da camisa** (0 a 99, único), nível (1 a 5) e **uma ou
  mais posições** (armador, ala-armador, ala, ala-pivô, pivô). A tabela ordena por qualquer coluna.
- **Rachas** — CRUD com data, hora, local e formato **5x5** (quadra inteira) ou **3x3** (meia
  quadra).
- **Convocação** — inclui e remove jogadores e define o time de cada um (A ou B) direto na lista.
- **Times à mão, sorteio opcional** — o time de cada jogador é escolhido na lista; o **sorteio
  equilibrado** fica como atalho: ordena por nível e distribui em serpentina (A, B, B, A, A…),
  mostrando a soma de cada time e a diferença.
- **Scout ao vivo** — cronômetro com pausa, placar e, por jogador: cesta de fora, cesta de dentro,
  erro de fora, erro de dentro, assistência e toco. **Desfazer** o último lance.
- **Pontuação por formato** — 5x5: 2 dentro e 3 fora; 3x3: 1 dentro e 2 fora.
- **Limites de jogo** — pontos (ex.: até 21) e/ou tempo (ex.: 10 minutos); **vale o que chegar
  primeiro**. Ao atingir, o app avisa, trava os botões do scout e o servidor recusa novos lances
  até encerrar.
- **Ranking** — soma de todos os rachas: pontos, assistências, tocos, **FG%** (aproveitamento
  geral) e **3FG%** (de fora do arco), com ordenação por qualquer coluna — inclusive **posição
  principal**, para comparar armadores e pivôs.
- **Tema claro e escuro** — escuro por padrão, com botão no canto direito do topo e preferência
  salva no navegador.

## Demonstração

| Jogadores | Ranking |
| :---: | :---: |
| ![Jogadores](docs/capturas/jogadores.png) | ![Ranking](docs/capturas/ranking.png) |

| Convocação e times | Scout ao vivo |
| :---: | :---: |
| ![Convocação](docs/capturas/convocacao.png) | ![Scout](docs/capturas/jogo.png) |

## Interface

Tema escuro com cores chapadas (sem gradiente) e cantos retos: vermelho (time A), azul (time B) e
âmbar no placar. O tema claro fica a um clique no botão do canto direito do topo e a escolha fica
salva. A página inicial tem um destaque para o próximo racha e uma tabela com todos os outros — em
vez de um mural de cards.

Enquanto os dados chegam, as tabelas mostram **skeleton screens** no formato das colunas, com um
pulso discreto e sem gradiente; se a chamada falhar, o esqueleto dá lugar a uma linha de erro.

![Tema claro](docs/capturas/tema-claro.png)

## Tecnologias

| Camada | O que foi usado |
| --- | --- |
| Front-end | HTML5 semântico, CSS3 (grid, flexbox, media queries, `prefers-reduced-motion`), JavaScript ES6+ em módulos, Fetch API |
| Back-end | Node.js 22.13+, Express 5, `cors`, `express.json()` |
| Banco | SQLite pelo módulo nativo `node:sqlite` (`DatabaseSync`) — arquivo `backend/data/racha.db` |
| Desenvolvimento | `npm`, `nodemon` |
| Tipografia | Barlow Condensed (SIL OFL 1.1), auto-hospedada em `frontend/fonts/` |
| Qualidade | axe-core 4.10.2, checagem de sintaxe com `node --check` |

## Como executar

### Requisitos

- **Node.js 22.13 ou superior** (`node -v`) — o banco usa o módulo nativo `node:sqlite`.
- `npm`.

### Passos

```bash
git clone https://github.com/luisEduardosilv/bola-ao-alto.git
cd bola-ao-alto/backend
npm install
npm start
```

Abra <http://localhost:3000>. Na primeira execução o banco é criado e populado com 8 jogadores e
quatro rachas 3x3: três encerrados (com lances, para o ranking) e um com os times definidos, pronto
para começar.

| Comando | O que faz |
| --- | --- |
| `npm start` | sobe o servidor |
| `npm run dev` | sobe com `nodemon`, recarregando ao salvar |
| `npm run seed -- --recriar` | apaga o banco e repopula os dados de demonstração |

| Variável | Padrão | Para que serve |
| --- | --- | --- |
| `PORT` | `3000` | porta do servidor |
| `RACHA_DB` | `backend/data/racha.db` | caminho do banco |

## Deploy

Front no **Cloudflare Pages** e API no **Railway** (Docker + volume para o SQLite). O passo a
passo, variáveis e limites do plano free estão em [DEPLOY.md](DEPLOY.md).

- **Demo:** <https://bola-ao-alto.luiseduardosilva799.workers.dev/>
- **API:** <https://bola-ao-alto-production.up.railway.app/api/saude>

| Item | Custo |
| --- | --- |
| Cloudflare Pages (front) | US$ 0 |
| Railway Free (API + volume 0,5 GB) | US$ 0, com sono quando ocioso |
| Railway Hobby (sempre ligado) | US$ 5/mês |

Em produção, o front usa a URL da API definida em `frontend/js/config.js`; em `localhost`, ele
continua usando `/api`.

## Estrutura

```
bola-ao-alto/
├── Dockerfile                # imagem da API (Railway)
├── railway.toml              # healthcheck e restart
├── DEPLOY.md                 # passo a passo do deploy
├── backend/
│   ├── server.js             # app Express, middlewares, erros e boot
│   ├── db/
│   │   ├── index.js          # conexão e consultas (node:sqlite)
│   │   ├── schema.sql        # modelo de dados
│   │   └── seed.js           # dados de demonstração
│   ├── lib/
│   │   ├── validacao.js      # validação dos corpos das requisições
│   │   ├── sorteio.js        # distribuição equilibrada dos times
│   │   ├── racha.js          # consultas de detalhe, placar e estatísticas
│   │   └── erros.js          # ErroHttp
│   └── routes/
│       ├── jogadores.js
│       ├── rachas.js         # CRUD, convocação, sorteio, scout
│       └── ranking.js
├── frontend/
│   ├── index.html            # lista de rachas
│   ├── racha.html            # convocação, sorteio e scout
│   ├── jogadores.html
│   ├── ranking.html
│   ├── 404.html
│   ├── css/estilos.css
│   └── js/
│       ├── api.js
│       ├── config.js         # URL da API em produção
│       ├── ui.js
│       ├── topo.js           # menu mobile
│       ├── tema.js           # alternância claro/escuro
│       ├── rachas.js
│       ├── racha.js          # orquestra a página do racha
│       ├── racha/
│       │   ├── estado.js     # elementos, estado e utilidades
│       │   ├── relogio.js    # cronômetro e limite
│       │   ├── cabecalho.js  # cabeçalho, ações, placar e fim de jogo
│       │   ├── convocacao.js # convocação e times
│       │   ├── scout.js      # times, jogadores e ações do scout
│       │   └── feed.js       # últimos lances
│       ├── jogadores.js
│       └── ranking.js
├── docs/capturas/            # screenshots usadas no README
├── README.md
├── ROTEIRO-APRESENTACAO.md
└── LICENSE
```

## Modelo de dados

```
jogadores     (id, numero, nome, nivel 1-5, posicoes "ala,ala-pivo", criado_em)
rachas        (id, data, hora, local, tipo 5x5|3x3, status, limite_pontos, limite_minutos, criado_em)
participacoes (id, racha_id, jogador_id, equipe A|B, UNIQUE(racha_id, jogador_id))
eventos       (id, racha_id, jogador_id, tipo, acertou, pontos, tentativa, criado_em)
```

- `jogadores.numero` é o número da camisa (0 a 99), com **índice único** — dois jogadores não
  podem usar o mesmo número.
- `jogadores.posicoes` guarda uma ou mais posições separadas por vírgula — o mesmo jogador pode
  fazer ala e ala-pivô, por exemplo. **A primeira é a posição principal** e aparece marcada como
  "(principal)" na interface.
- `UNIQUE (racha_id, jogador_id)` impede convocar a mesma pessoa duas vezes.
- `ON DELETE CASCADE`: excluir jogador ou racha limpa participações e lances.
- `eventos.tentativa` guarda o valor do arremesso (1–3) mesmo quando errou — é o que permite dizer
  "erro de 3" no feed e calcular aproveitamento.
- `status` controla o fluxo: `aberta` → `sorteada` → `em_andamento` → `encerrada`. `sorteada` quer
  dizer **times definidos** — todo mundo com A ou B, escolhido à mão ou pelo sorteio.
- `limite_pontos` e `limite_minutos` são opcionais e independentes: o jogo para no que chegar
  primeiro. O limite por pontos é checado no servidor antes de gravar cada lance; o de tempo, pelo
  relógio do scout.

## API REST

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/api/jogadores` | lista com a contagem de rachas |
| POST | `/api/jogadores` | cadastra um jogador |
| PUT | `/api/jogadores/:id` | altera um jogador |
| DELETE | `/api/jogadores/:id` | remove um jogador |
| GET | `/api/rachas` | lista com convocados e pontos |
| POST | `/api/rachas` | cria um racha |
| GET | `/api/rachas/:id` | detalhe (convocados, times, placar, lances, estatísticas) |
| PUT | `/api/rachas/:id` | edita (antes de começar) |
| DELETE | `/api/rachas/:id` | exclui |
| POST | `/api/rachas/:id/convocar` | convoca um jogador |
| DELETE | `/api/rachas/:id/convocar/:jogadorId` | desconvocar |
| PUT | `/api/rachas/:id/equipe` | define o time (A ou B) de um convocado |
| POST | `/api/rachas/:id/sortear` | sorteia os times (opcional) |
| POST | `/api/rachas/:id/iniciar` | começa o jogo |
| POST | `/api/rachas/:id/encerrar` | encerra o jogo |
| POST | `/api/rachas/:id/eventos` | anota um lance |
| DELETE | `/api/rachas/:id/eventos/:eventoId` | desfaz um lance |
| GET | `/api/ranking` | soma por jogador |
| GET | `/api/saude` | verificação rápida |

Sucesso: `200`, `201` ou `204`. Erros: `400` (validação), `404` (não encontrado), `409` (conflito
de estado), `413` (corpo grande demais) e `500` (erro interno). Erros de validação vêm com o
detalhe por campo:

```json
{ "erro": "Confira os campos destacados.", "campos": { "nome": "Informe o nome do jogador…" } }
```

## Acessibilidade

Referência **WCAG 2.1 AA**, auditada com **axe-core 4.10.2** — zero violações nas quatro telas
principais, no 404 e nos dois temas:

- HTML semântico (`header`, `nav`, `main`, `section`, `table` com `caption` e `th scope`), skip
  link e hierarquia de títulos.
- Todo campo com `<label>`, erros ligados por `aria-describedby` e `aria-invalid`, foco no primeiro
  erro.
- Placar e mensagens anunciados com `role="status"` e `aria-live="polite"`.
- Botões de scout com `aria-label` ("+3 para Luis"), alvos de toque confortáveis.
- Tabelas ordenáveis com `aria-sort`; as setas são decorativas (`aria-hidden`) para não poluir a
  leitura por leitor de tela.
- Foco visível e `prefers-reduced-motion` respeitado.
- Reflow sem rolagem horizontal até 320 px (times empilhados, tabelas com rótulos).

## Decisões

**Por que o sorteio (opcional) é serpentina?** Ordenar por nível e alternar A, B, B, A… deixa as
somas próximas sem precisar de otimização: é rápido, determinístico o suficiente e fácil de
explicar. O app mostra a soma de cada time e a diferença — e o normal é montar os times à mão.

**Por que guardar `tentativa`?** Porque `pontos` é zero quando erra; sem o valor tentado não dá para
distinguir "erro de 2" de "erro de 3" nem calcular aproveitamento por distância.

**Por que o status bloqueia ações?** Para o scout não aceitar lance de racha não iniciada e para não
deixar editar dados no meio do jogo — validação no servidor, não só na tela.

## Limitações conhecidas

- O cronômetro roda no navegador: recarregar a página reinicia a contagem. Placar, times e lances
  ficam no banco.
- Não há login nem perfis; qualquer pessoa com acesso ao app pode editar o elenco e os rachas.
- Excluir racha ou jogador é permitido em qualquer status, com confirmação na tela.
- Ainda não há suíte de testes automatizados; a validação é manual, com `node --check` nos
  módulos e auditorias de acessibilidade com axe-core.

## Como contribuir

Sugestões e correções são bem-vindas: abra uma issue descrevendo o problema ou o cenário. Para
mudanças, faça um fork, crie uma branch e abra um pull request.

## Licença

[MIT](LICENSE) © 2026 Luis Eduardo.

## Autor

Luis Eduardo — trabalho da disciplina de Desenvolvimento Web (4ª fase de Ciência da Computação).
GitHub: [@luisEduardosilv](https://github.com/luisEduardosilv).
