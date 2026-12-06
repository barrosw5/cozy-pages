[English](ROADMAP.md) | **Português**

# ROADMAP: JustRead, app de biblioteca de livros (PWA, Next.js + TypeScript + Firebase)

## Como usar este ficheiro

- Marca `[x]` só quando o passo funciona **e consegues explicá-lo por palavras tuas**.
- Segue as fases por ordem. Cada uma acaba com algo que funciona.
- O código é escrito por ti. Usa a IA para explicar conceitos e erros e para rever, não para gerar a solução.
- Quando bloqueares: lê o erro todo, tenta durante 20–30 minutos e depois pede uma pista.
- Não há prazos. Faz um passo pequeno de cada vez.
- **Primeiro as funcionalidades, o aspeto no fim.** As fases 1–12 são para fazer tudo funcionar com HTML simples, sem estilo. O design e a UX só começam na Fase 13.
- No fim de cada fase, escreve 3 coisas que aprendeste em `docs/aprendizagem.md`.

## Regras do projeto

- É feita primeiro para uma pessoa: as necessidades dela decidem o que entra.
- Offline-first: a app abre, mostra a biblioteca e guarda edições sem internet. Só a pesquisa de livros novos e as capas precisam dela.
- TypeScript em modo `strict`. Sem `any`. Tudo o que vem de fora (Google, CSV, Firestore) é validado com `zod`.
- Os componentes de UI só mostram dados e enviam eventos. As regras e o acesso aos dados ficam em `src/lib/`, que não sabe nada de React.
- **Organizar componentes e páginas como no barrosw5.dev.** Um `page.tsx` é uma casca vazia que só junta componentes (sem estado, sem lógica, sem chamadas a dados). Os componentes vivem em `src/components/`, uma pasta por funcionalidade mais `shared/` e `ui/`, e cada um chama o seu próprio hook (`src/hooks/`) para estado e lógica. Nunca criar `src/pages/` (ligaria o antigo Pages Router).
- **Storybook para cada componente.** Cada componente em `src/components/` tem um `.stories.tsx` ao lado, com uma story por estado (normal, a carregar, vazio, erro, desativado...). O `title` da story indica a pasta (`Shared/BookCard` → `shared/BookCard.tsx`). Os dados das stories e dos testes ficam em `components/fixtures/`.
- O Firestore só é tocado pela camada de repositório (`src/lib/repo/`), para que a base de dados possa ser trocada mais tarde.
- Chaves e configuração ficam em `.env.local` (e nas definições da Vercel), nunca no Git. Restringe todas as chaves de API no Google Cloud. A chave da Google Books só existe no servidor: nunca começa por `NEXT_PUBLIC_`.
- O conteúdo da Google Books (capas, sinopses) é mostrado, não copiado, a menos que os termos atuais digam o contrário. Relê-os na Fase 5.
- O Excel dela e dados pessoais nunca vão para o Git.
- **Antes de cada tarefa, lê o `CLAUDE.md` e este roadmap** e confirma que o trabalho cabe nos dois. Quando um passo fica feito, marca-o no `ROADMAP.md` e no `ROADMAP.pt.md` no mesmo PR. Os dois roadmaps (e os dois READMEs) dizem sempre o mesmo: mudar um é mudar o outro.
- **O `main` está protegido: nunca fazer commit nem push direto para ele.** O trabalho passa por um branch e um pull request, e um PR só entra com as verificações do GitHub Actions a verde. Os merges são **squash**: o título do PR passa a ser a mensagem do commit e segue **Conventional Commits** (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `ci`, `perf`).
- **Antes de juntar código**, usa a primeira opção que resolve por completo: o que já existe no repo, depois a plataforma, depois uma dependência já instalada, e só no fim código novo. Nunca juntar uma dependência por poucas linhas, nem uma abstração que ninguém pediu. Isto nunca se sobrepõe às regras de testes, stories, documentação e texto.
- **Idioma:** decide na Fase 0 se a app é bilingue (`en` e `pt`). Se for, nenhuma funcionalidade sai só num idioma, nenhum texto visível está escrito nos componentes (tudo passa por `t('chave')`), os dois ficheiros de mensagens têm sempre as mesmas chaves (um teste falha o CI se não tiverem), e datas, números e preços são formatados para o idioma com `Intl`. O português é de Portugal ("ecrã", "guardar"). Os `aria-label`, o texto `alt` e as mensagens de erro também são traduzidos.
- **Estilo só com tokens de design.** Cores, escala de texto, espaçamentos e cantos vêm dos tokens em `globals.css`, através das classes do Tailwind. Nunca valores soltos (`#fff`, `text-[42px]`, `p-[13px]`): um valor novo passa primeiro a token. O aspeto segue o `docs/DESIGN.md`. Os temas claro e escuro usam as cores do tema, nunca cores que só funcionam num modo.
- **Primeiro o telemóvel, e responsivo também em altura.** Escreve primeiro os estilos do telemóvel e junta os ecrãs maiores com breakpoints (`md:`, `lg:`). Se o conteúdo de uma página cabe no ecrã, a página não faz scroll e o rodapé fica em baixo: a altura livre é preenchida com flex, não com muito padding fixo. Verifica também ecrãs baixos (por exemplo 360×640).
- **As stories são estados.** Uma story tem o nome do seu estado (`Empty`, `Loading`, `Dark`...) e o utilizador abre-a e interage com ela à mão. O `play` só **verifica** esse estado e nunca clica nem o altera. Os testes de interação (clicar e verificar) vão para stories separadas com a tag `!dev`. Nunca fixar o idioma numa story (a barra de ferramentas escolhe-o) e só fixar o tema quando o tema é o estado. As stories correm como testes e o CI corre `build-storybook`.
- **Testes:** cada fluxo visível ao utilizador tem um teste de ponta a ponta, e **cada bug encontrado à mão ganha um teste de regressão** que falha quando o bug volta (confirma que falha, repondo o bug uma vez). Encontra os elementos por papel e nome acessível (`getByRole`), como um utilizador faria. Lê os textos das traduções, nunca os escrevas à mão. Um `fixtures.ts` partilhado falha qualquer teste que escreva um erro na consola.
- **Documentação:** cada função exportada em `src/lib/` e nos route handlers tem **TSDoc** (o que faz, parâmetros, valor devolvido, erros que pode lançar). Cada endpoint HTTP (route handlers e chamadas à Google Books ou à PORBASE) está documentado em `docs/API.md`: método, caminho, autenticação, pedido, respostas e códigos de erro, com um exemplo. Mudar um endpoint é atualizar a documentação no mesmo PR.
- **Ambiente e ferramentas:** cada variável de ambiente nova entra no `.env.example` (sem o valor) e nas definições da Vercel, no mesmo PR. O `NEXT_PUBLIC_` é só para valores que podem ser públicos, e esses ficam fixos no build, por isso mudar um exige novo deploy. O Node fica fixo em `engines.node` e `.node-version`, e o pnpm em `packageManager`.

## O que o protótipo provou

O protótipo descartável (`just-read-teste`) respondeu a "vale a pena construir isto?". Guarda esta tabela: é a razão da stack abaixo.

| Teste                                                                                            | Resultado                                                                                                           |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| Login Google, guardar no Firestore                                                               | Funciona                                                                                                            |
| Leitor de códigos de barras no telemóvel dela (Firefox, Android)                                 | Funciona, depois de permitir a câmara                                                                               |
| Pesquisa por ISBN (Google Books) com sinopse                                                     | Funciona                                                                                                            |
| Capas: Google primeiro, Open Library como alternativa                                            | Funciona. A Google sozinha falhava em alguns                                                                        |
| Importar os dois separadores do CSV                                                              | Funciona. 24 livros, campos preenchidos                                                                             |
| Capas por título nos livros importados                                                           | Cerca de 60–70%, com algumas correspondências erradas                                                               |
| PORBASE (biblioteca nacional) a partir do browser                                                | **Bloqueado** pelo browser (CORS). Precisa de um servidor, por isso a Fase 5 tenta-o com um route handler da Vercel |
| Edição offline, sincronização entre dois aparelhos, wishlist partilhada, ela a usar durante dias | **Ainda por testar** (passam a ser as fases 8, 10 e 12)                                                             |

## Porquê Firebase e não Supabase

|                               | Firebase (Firestore)                                                                         | Supabase (Postgres)                                                                                        |
| ----------------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Offline**                   | Incluído: cache local, escritas em fila, vários separadores, sincroniza ao voltar a rede     | Não incluído. Precisa de uma camada extra (PowerSync, ElectricSQL, RxDB) ou de código de sincronização teu |
| **Modelo de dados**           | Documentos. Serve bem para uma biblioteca de algumas centenas de livros                      | Relacional. Melhor para autores, séries e estatísticas                                                     |
| **Pesquisa**                  | Sem pesquisa de texto completo. Pesquisa-se no browser (chega neste tamanho)                 | SQL a sério e pesquisa de texto completo                                                                   |
| **Plano grátis**              | Spark: sem cartão, nunca pausa                                                               | Os projetos grátis pausam após um período sem uso                                                          |
| **Segurança**                 | Regras do Firestore                                                                          | Row Level Security (RLS)                                                                                   |
| **Código de servidor**        | As Cloud Functions precisam do plano pago (Blaze). Aqui não fazem falta: a Vercel cobre isso | Edge Functions no plano grátis                                                                             |
| **Dependência do fornecedor** | Alta                                                                                         | Baixa, é Postgres normal                                                                                   |

**Decisão:** Firebase. A única coisa que a app tem de fazer bem é funcionar offline numa livraria, e o Firestore faz isso com poucas linhas de configuração. Com o Supabase seria um projeto extra inteiro. Os pontos fracos (sem pesquisa, sem joins) quase não pesam na biblioteca de uma pessoa.

**Quando rever:** se as séries, os autores e as estatísticas anuais começarem a custar, ou se o offline passar a importar menos. A camada de repositório (Fase 3) existe para que trocar custe semanas, e não uma reescrita.

## Decisão de alojamento: Vercel para a app, Firebase para os dados

|                                           | Firebase Hosting (exportação estática)       | Vercel                                                                           |
| ----------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------- |
| **O que corre**                           | Só ficheiros. Todo o código corre no browser | Ficheiros e também código de servidor (route handlers, renderização no servidor) |
| **Esconder uma chave / chamar a PORBASE** | Não dá, não há servidor                      | Dá, com um route handler, de graça                                               |
| **Pré-visualização de branches**          | Canais de pré-visualização                   | Automática em cada pull request                                                  |
| **Configuração**                          | Uma só consola para tudo                     | Um segundo serviço. O login precisa de configuração extra (Fase 2)               |
| **Plano grátis**                          | Spark, sem cartão                            | Plano Hobby, pensado para uso não comercial                                      |

**Decisão:** a Vercel aloja a app Next.js. O Firebase só dá o Auth e o Firestore.

Porquê: os route handlers dão-nos código de servidor sem custo, por isso a chave da Google Books fica no servidor e a PORBASE (a única coisa que o protótipo não conseguiu) passa a ser possível. A Vercel também torna o Next.js e as pré-visualizações de branches muito simples.

O custo: um segundo serviço e conta, o plano Hobby é para uso não comercial (serve numa app pessoal, revê se algum dia render dinheiro), e o login do Firebase precisa de configuração extra num domínio que não é do Firebase.

Os dados e o login continuam no browser através do Firestore. O código de servidor serve só para APIs externas, por isso não há Firebase Admin SDK nem segredos do Firebase na Vercel.

## Arquitetura

```
Componentes React (UI)
   ↓ eventos       ↑ estado (hooks, TanStack Query)
src/lib/repo/ (repositório: o único código que chama o Firebase)
   ↓
Firebase SDK (Auth + Firestore com cache local persistente)
   ↓
Firestore  users/{uid}/books/{bookId}
           wishlists/{shareId}

Route handlers na Vercel (src/app/api/), as chaves ficam no servidor:
Google Books, PORBASE      (as capas da Open Library carregam direto do browser)
```

```
just-read/
├── src/
│   ├── app/                 # rotas do Next.js: os page.tsx são cascas vazias, e route handlers em api/
│   ├── components/          # uma pasta por funcionalidade + shared/ e ui/; cada .tsx tem um .stories.tsx ao lado
│   │   ├── library/         # ex.: BookList, BookCard, BookForm
│   │   ├── layout/          # estrutura da app, navegação
│   │   ├── shared/          # peças reutilizadas entre funcionalidades
│   │   ├── ui/              # primitivos (botões, campos, diálogos)
│   │   └── fixtures/        # dados para stories e testes
│   ├── lib/
│   │   ├── firebase.ts
│   │   ├── repo/            # livros, wishlist
│   │   ├── domain/          # tipos, schemas zod, regras (sem React)
│   │   ├── isbn/            # validação, conversão
│   │   ├── sources/         # googleBooks, openLibrary
│   │   └── csv/
│   └── hooks/
├── .storybook/              # configuração do Storybook
├── tests/                   # e2e (Playwright)
├── docs/                    # aprendizagem.md, necessidades.md, decisoes.md
├── firestore.rules
├── firestore.indexes.json
├── firebase.json
├── ROADMAP.md
├── ROADMAP.pt.md
└── README.md
```

---

## Fase 0: Fechar o protótipo e preparar as ferramentas

**Aprendes:** o que cada ferramenta faz e como é um início de projeto limpo.

### 0.1 Fechar o protótipo

O protótipo esteve num site público só porque tinha de ser testado num telemóvel a sério: a câmara exige HTTPS e o telemóvel não acede ao `localhost`. Nunca foi para ficar no ar.

- [x] Desligar o site (`firebase hosting:disable`). Agora devolve 404
- [x] Trocar as regras do Firestore por "negar tudo"
- [x] Encerrar o projeto Google Cloud a mais, `justread-516816` (IAM e administração > Configurações > Encerrar). Tinha a chave Books do protótipo, que ficou exposta no JavaScript público do site. A partir de agora usa só o `justread-62ef9`
- [x] Criar a chave nova da Books API dentro do `justread-62ef9` (nome `books api`, restrita à Books API). A Fase 5 muda a restrição de aplicativo dela
- [x] No Firebase > Authentication > Users, apagar o utilizador de teste, ou mantê-lo se reutilizares o projeto
- [x] No Firestore, apagar os dados de teste (`users`, `wishlists`)
- [x] Decidido: usar só o projeto Firebase `justread-62ef9`. Um projeto Firebase é um projeto Google Cloud, por isso há só um

### 0.2 Ferramentas

- [x] Instalar o **Node.js LTS** e confirmar com `node -v`
- [x] Escolher um gestor de pacotes (`npm` ou `pnpm`) e manter-te nele
- [x] Instalar o **Firebase CLI**: `npm i -g firebase-tools`, depois `firebase login`
- [x] Criar uma conta na Vercel (entrar com o GitHub)
- [x] Instalar um **JDK** (o emulador do Firestore precisa de Java)
- [x] Extensões do VS Code: ESLint, Prettier, Tailwind CSS IntelliSense (para mais tarde)

### 0.3 Criar o projeto

- [x] `npx create-next-app@latest just-read` com TypeScript, ESLint, App Router, pasta `src/` e o alias de imports `@/*`
- [x] Ligar `"strict": true` no `tsconfig.json` e juntar `noUncheckedIndexedAccess`
- [x] Juntar o Prettier e um script `format`
- [x] Juntar o **Vitest** para testes unitários e correr um teste de exemplo
- [ ] Juntar o **Storybook** (`pnpm dlx storybook@latest init`) com o addon do Vitest, para as stories correrem também como testes, e o addon de a11y. Juntar os scripts `storybook` e `build-storybook` e escrever uma story de exemplo
- [ ] Criar as pastas vazias `src/components/{layout,shared,ui,fixtures}` e `src/hooks/`, e escrever as regras das camadas (página → componente → hook → `lib/`) em `docs/decisoes.md`
- [x] Criar o `CLAUDE.md` com as regras do projeto acima (começa por "lê este ficheiro e o ROADMAP.md primeiro") e manter o `AGENTS.md` como o Next.js o gerou
- [x] Criar `.env.example`, `docs/API.md` e um primeiro `docs/DESIGN.md` (mesmo que com poucas linhas), e fixar o Node e o pnpm (`engines.node`, `.node-version`, `packageManager`)
- [ ] Decidir se a app é bilingue (`en` e `pt`). Se sim, configurar já o **next-intl**: `src/i18n/messages/{en,pt}.json` e um teste que confirma que ambos têm as mesmas chaves. É muito mais barato agora do que depois de haver ecrãs
- [ ] Proteger o `main` no GitHub (exigir PR e verificações a verde) e juntar `.github/workflows/ci.yml` (lint, tipos, testes, build, `build-storybook`) e `pr-title.yml` (o título do PR tem de ser um Conventional Commit). A partir daqui, o trabalho passa por branches e PRs
- [x] Deixar o `next.config.ts` como está por agora (sem exportação estática: a app corre na Vercel). Mais tarde ganha um rewrite para o login (Fase 2)
- [x] Configurar o `.gitignore` (mantendo `.env*.local`, `.vercel/`, `.firebase/`, `node_modules/`)
- [x] Criar `README.md` (o que é, em 3 linhas), `docs/aprendizagem.md` e `docs/decisoes.md` (copia as secções "Porquê Firebase" e "Alojamento")
- [x] Copiar este roadmap para a raiz e criar o repo:

```powershell
git init -b main
git add .
git status          # confirma o que vai entrar
git commit -m "chore: projeto inicial"
gh repo create just-read --private --source=. --remote=origin --push
```

- [x] Em vercel.com, importar o repo do GitHub e confirmar que a página inicial é publicada

**Feito quando:** o `npm run dev` abre a página inicial, o `npm test` passa e a página inicial está no ar num endereço `*.vercel.app`.

---

## Fase 1: Bases de TypeScript, React e Next.js

Se já dominas isto, faz só o "Feito quando" e avança.

**Aprendes:** o suficiente para não copiares código às cegas.

- [ ] TypeScript: types vs interfaces, uniões, genéricos, narrowing, `unknown` vs `any`, `as const`
- [ ] React: componentes, props, estado, efeitos, e porque é que os efeitos são muitas vezes a ferramenta errada
- [ ] React: listas e keys, inputs controlados, hooks próprios, contexto
- [ ] Next.js App Router: componentes de servidor vs de cliente, `"use client"`, layouts, rotas, `useSearchParams`, route handlers
- [ ] Exercício: uma página com uma lista de livros falsos, um filtro de texto e um botão "marcar como lido", com 3 testes

**Feito quando:** explicas o que faz o `"use client"` e para que serve um route handler.

---

## Fase 2: Firebase e login

**Aprendes:** a configuração do Firebase, o estado de autenticação, os emuladores, e porque é que a `apiKey` do Firebase não é um segredo e a chave da Books tem de ser restringida.

- [ ] `npm i firebase`
- [ ] Criar o `.env.local` com os valores `NEXT_PUBLIC_FIREBASE_*` e um `.env.example` sem valores
- [ ] Juntar as mesmas variáveis na Vercel > Settings > Environment Variables
- [ ] `src/lib/firebase.ts`: inicializar a app uma só vez. Criar o Firestore com `persistentLocalCache` e `persistentMultipleTabManager` (só no browser)
- [ ] `firebase init emulators` (Auth e Firestore). Correr a app contra os emuladores em desenvolvimento
- [ ] Contexto de autenticação: `onAuthStateChanged`, um hook `useAuth()`, estados `loading` / `signedOut` / `signedIn`
- [ ] Entrar com a Google (`signInWithPopup`). Testar no telemóvel: se o popup falhar no iPhone, passar para `signInWithRedirect`
- [ ] Fazer o login funcionar no domínio da Vercel. Os browsers que bloqueiam o armazenamento de terceiros (Safari no iPhone) estragam o login do Firebase quando o `authDomain` é outro domínio. A solução habitual: pôr o `authDomain` no teu próprio domínio, juntar no `next.config.ts` um rewrite que envia `/__/auth/*` para `https://justread-62ef9.firebaseapp.com/__/auth/*`, e juntar `https://O-TEU-DOMINIO/__/auth/handler` aos URIs de redirecionamento do cliente OAuth. Relê a documentação atual do Firebase sobre isto antes de o fazeres
- [ ] Terminar a sessão e proteger as rotas (redirecionar quando não há sessão)
- [ ] Juntar `localhost`, o teu domínio `*.vercel.app` e o domínio final em Authentication > Settings > Authorized domains

**Feito quando:** entras no PC e no telemóvel, no endereço real da Vercel, e o teu `uid` aparece no ecrã.

---

## Fase 3: Modelo de domínio, regras e repositório

**Aprendes:** modelar com tipos, validar dados de fora e proteger o Firestore antes de escrever qualquer ecrã.

- [ ] Escrever o que um livro tem: título, autores, ISBN, editora, idioma, páginas, género, estado, preço, datas, avaliação, review, notas, capa
- [ ] Tipos e **schemas zod** em `src/lib/domain/` (`Book`, `Status`, `Note`). Obrigatório: só o título
- [ ] Estados: `wishlist`, `owned`, `reading`, `read`. Decidir se "quero ler" e "quero comprar" são a mesma coisa para ela
- [ ] Decidir o id do documento: o ISBN quando existe, um id aleatório quando não
- [ ] Guardar o ISBN como texto e as datas como strings ISO
- [ ] Conversores do Firestore, para os documentos serem validados com zod ao ler
- [ ] Uma interface de repositório (`BookRepo`: listar/subscrever, obter, guardar, apagar) e a implementação em Firestore
- [ ] **Regras de segurança** em `firestore.rules`: cada utilizador só lê e escreve `users/{uid}/**`, tudo o resto é negado
- [ ] Validar tipos e tamanhos dos campos nas regras (o limite de um documento é 1 MiB)
- [ ] Testes das regras com o emulador (`@firebase/rules-unit-testing`): permitido, dados de outro utilizador negados, sem sessão negado
- [ ] Testes unitários dos schemas (título vazio, tipos errados, campos a mais)

**Feito quando:** os testes das regras passam e não consegues ler os livros de outro utilizador, mesmo a tentar.

---

## Fase 4: Biblioteca (adicionar à mão, listar, editar)

**Aprendes:** subscrições em tempo real, UI otimista e comportamento offline.

- [ ] Hook `useBooks()` com `onSnapshot` e `includeMetadataChanges`, a expor `pending` por livro
- [ ] Construir a lista e o formulário como componentes em `src/components/library/`, cada um com o seu `.stories.tsx` (normal, a carregar, vazio, erro). A página só os junta
- [ ] Adicionar um livro à mão (título obrigatório)
- [ ] Lista com estados de a carregar, vazio e erro
- [ ] Detalhe do livro e formulário de edição, com mensagens de validação
- [ ] Mudar o estado depressa a partir da lista
- [ ] Apagar com confirmação
- [ ] Não voltar a desenhar a lista enquanto alguém escreve num campo (o protótipo tinha este erro)
- [ ] Pesquisa por título, autor e ISBN, ignorando acentos e maiúsculas
- [ ] Filtros (estado, género) e ordenação (título, data de adição)
- [ ] Paginação: mostrar 20 de cada vez, "mostrar mais"
- [ ] Mostrar uma marca "ainda não sincronizado" nas escritas pendentes
- [ ] Testar offline nas DevTools: adicionar e editar offline, voltar a ligar, confirmar que sincroniza

**Feito quando:** ela adiciona, encontra e edita um livro sem ajuda, e as edições feitas offline não se perdem.

---

## Fase 5: Adicionar por ISBN e dados do livro

**Aprendes:** chamar APIs externas com segurança, cache e ler os termos de uma API.

- [ ] Utilitários de ISBN: tirar hífenes, validar o dígito de controlo, converter ISBN-10 ↔ ISBN-13, testes com exemplos reais
- [ ] **Ler os termos atuais da Google Books API** e anotar o que podes guardar (título e autor? capas? sinopses?) em `docs/decisoes.md`
- [ ] Usar a chave `books api` do Google Cloud. Guardá-la como `GOOGLE_BOOKS_KEY` (sem `NEXT_PUBLIC_`) no `.env.local` e na Vercel
- [ ] **Mudar a restrição da chave:** um pedido feito por um servidor não tem referenciador de site, por isso a restrição atual de "referenciadores HTTP" faria a Google recusá-lo. Pôr a restrição de aplicativo em "Nenhuma" e manter só a restrição à **Books API**, e definir um limite diário de quota
- [ ] Route handler `src/app/api/books/[isbn]/route.ts`: validar primeiro o ISBN (para não servir de proxy aberto), chamar a Google com a chave do servidor, validar com `zod` e devolver só os campos de que precisas. Tratar 403, 429 e sem resultados
- [ ] Proteger os route handlers: aceitar só utilizadores com sessão (verificar o token de ID do Firebase no servidor, por exemplo com `jose` e as chaves públicas da Google, que não precisa de segredo de administrador) e juntar um limite simples de pedidos
- [ ] `sources/googleBooks.ts`: o cliente do lado do browser que chama o teu route handler, com tratamento de erros (sem rede, 403, 429, sem resultados)
- [ ] `sources/openLibrary.ts`: capa por ISBN, com `?default=false` para saberes quando não há
- [ ] Opcional, e o que o protótipo não conseguiu: um route handler que pergunta o livro à **PORBASE** (um servidor não tem o problema do CORS). Testá-lo com 20 livros portugueses e usá-lo para preencher editoras em falta
- [ ] Ordem das capas: foto dela, depois Google, depois Open Library, depois um marcador
- [ ] Ecrã de pesquisa: escrever um ISBN, ver o resultado, editar, guardar
- [ ] Preencher título, autor, editora, idioma e páginas ao guardar (o protótipo provou que é isto que ela espera)
- [ ] Não apagar o que ela escreveu quando um livro é lido duas vezes
- [ ] Detetar duplicados (o mesmo ISBN já está na biblioteca) e avisar
- [ ] Guardar as pesquisas em cache na memória (TanStack Query) e respeitar a quota diária
- [ ] Mostrar a atribuição "powered by Google" como os termos exigem
- [ ] Tirar uma foto à capa, reduzi-la no browser e guardá-la (tem de caber no documento)

**Feito quando:** adicionas 20 livros dela escrevendo o ISBN e a maioria tem título, autor e capa.

---

## Fase 6: Leitor de códigos de barras

**Aprendes:** permissões da câmara, `getUserMedia` e uma biblioteca que funciona onde a API do browser não existe.

O protótipo usou o ponyfill `barcode-detector`. Funcionou no telemóvel dela.

- [ ] `npm i barcode-detector`. Confirma a versão atual e como carrega o ficheiro WebAssembly
- [ ] Componente `<Scanner />`: pedir a câmara, mostrar o vídeo, parar as tracks ao desmontar (sem fugas)
- [ ] Detetar só EAN-13 que começa por 978 ou 979
- [ ] Não ler o mesmo código duas vezes seguidas
- [ ] Mensagens claras para cada erro: permissão recusada (`NotAllowedError`), sem câmara, contexto inseguro
- [ ] Manter sempre a alternativa de escrever o ISBN
- [ ] Opcional: botão de lanterna e uma vibração ou som curto quando lê
- [ ] Ler vários livros seguidos e depois revê-los numa lista
- [ ] Testar em Android (Chrome e Firefox) e em iPhone (Safari)
- [ ] Contar quantos de 15 livros dela são lidos à primeira, e quanto tempo demora

**Feito quando:** 13 ou mais de 15 livros são lidos em poucos segundos cada, no telemóvel dela.

---

## Fase 7: Importação e cópia de segurança

**Aprendes:** ler dados reais desarrumados, pré-visualizações e não perder dados do utilizador.

Faz a cópia de segurança **antes** de ela passar para a app o que tem no Excel.

- [ ] Exportar tudo para JSON com `schemaVersion`, e para CSV
- [ ] Restaurar a partir de JSON: validar primeiro, pedir confirmação e escrever em lotes (no máximo 500 operações cada)
- [ ] Testar: exportar, importar para uma conta vazia, e os dados ficam iguais
- [ ] Importação de CSV com `papaparse`: tratar `,` e `;`, UTF-8, aspas, datas e células vazias
- [ ] Mapear as colunas dela para os campos do livro. O separador "lidos" e o da "wishlist" têm layouts diferentes
- [ ] Mostrar uma **pré-visualização com os erros** antes de importar o que quer que seja
- [ ] Detetar duplicados e nunca apagar nada automaticamente
- [ ] Decidir o que significa uma caixa marcada na folha da wishlist (o protótipo leu como "já tenho". Confirma com ela)
- [ ] Procurar capas e sinopses dos livros importados por título e autor, com a indicação "encontrado por título" e uma forma de corrigir uma correspondência errada
- [ ] Testar primeiro com um CSV inventado e depois com uma cópia do dela

**Feito quando:** os livros dela estão na app, o total bate certo com a folha e o restauro funciona.

---

## Fase 8: Wishlist partilhada

**Aprendes:** dados públicos com regras seguras e privacidade.

- [ ] Usar um **id de partilha aleatório**, não o `uid` do utilizador (o protótipo expunha o `uid` no link)
- [ ] `wishlists/{shareId}` guarda uma cópia dos itens da wishlist, com um campo `ownerUid`
- [ ] Regras: quem tem o link pode fazer `get`, ninguém pode fazer `list`, só o dono escreve ou apaga
- [ ] Página `/w/[id]` (agora uma rota dinâmica normal): só de leitura, em tempo real, com estados "já não está partilhada" e "não encontrada"
- [ ] Criar o link, copiá-lo e deixar de partilhar
- [ ] Manter a cópia pública sincronizada só depois de alterações reais, e não mais vezes do que o necessário
- [ ] Testes das regras para tudo isto
- [ ] Testar o link noutro telemóvel, sem conta

**Feito quando:** uma amiga abre o link sem entrar e vê as alterações à medida que as fazes.

---

## Fase 9: Funcionalidades de leitura

**Aprendes:** modelos mais ricos e dados derivados.

Ajusta esta fase ao que aprenderes com ela.

- [ ] Datas de início e fim, avaliação (1–5), review
- [ ] Página atual e uma barra de progresso
- [ ] Notas com número de página
- [ ] Releituras: decidir o modelo (uma lista de leituras por livro)
- [ ] Séries: um campo para o nome e o número da série, e uma vista agrupada
- [ ] Estatísticas de leitura: livros por ano e por género, páginas lidas
- [ ] Resumo anual
- [ ] Listas ou etiquetas, se ela pedir
- [ ] Testes unitários para cada cálculo (datas, contagens, casos limite como um livro sem data de fim)

**Feito quando:** os números da página de estatísticas batem certo com uma contagem à mão de uma pequena amostra.

---

## Fase 10: PWA que funciona

**Aprendes:** service workers, estratégias de cache e os limites do iOS. Esta é a PWA funcional, não a bonita.

- [ ] `app/manifest.ts` com nome, `display: standalone`, cores e ícones (192, 512 e um ícone maskable)
- [ ] Ícone Apple touch e as tags `apple-mobile-web-app`
- [ ] Service worker com o **Serwist** (ou semelhante). Confirma que versões do Next.js suporta
- [ ] Guardar a estrutura da app em cache para abrir sem internet. Rede primeiro para o HTML, cache primeiro para os ficheiros estáticos
- [ ] Não guardar em cache do service worker os pedidos de autenticação e do Firestore (o Firestore tem a sua cache)
- [ ] Fluxo de atualização: avisá-la quando há uma versão nova e recarregar quando ela pedir
- [ ] Instruções ou botão de "Instalar" (pedido no Android, "Adicionar ao ecrã principal" no iPhone)
- [ ] Teste offline completo: instalar, modo de avião, abrir, editar, voltar a ligar, confirmar a sincronização
- [ ] Testar dois aparelhos ao mesmo tempo e um conflito (o mesmo livro editado nos dois)
- [ ] Conhecer os limites do iOS (o armazenamento pode ser apagado após semanas sem uso) e dizê-lo na documentação
- [ ] Auditoria PWA do Lighthouse

**Feito quando:** a app instalada abre e funciona offline no telemóvel dela e no teu, e as alterações sincronizam quando voltas a ligar.

---

## Fase 11: Qualidade e segurança

**Aprendes:** testes que apanham erros reais, CI e uma revisão de segurança.

- [ ] Testes de componentes (React Testing Library) para os formulários e a lista
- [ ] Testes de ponta a ponta com **Playwright** contra os emuladores: entrar, adicionar, editar, pesquisar, importar
- [ ] Escrever os testes e2e como as regras mandam: `e2e/fixtures.ts` que falha com qualquer erro na consola, um ficheiro por área, localizadores `getByRole`, textos lidos das traduções e um teste de regressão por cada bug encontrado à mão
- [ ] Correr cada spec em desktop (Chromium, Firefox, WebKit) e em perfis de Android e iPhone. Num PR, correr os telemóveis só para os testes com a tag `@phone`
- [ ] No CI, correr o Playwright dentro da sua imagem Docker, com a tag igual à versão do `@playwright/test` no `package.json`
- [ ] TSDoc em cada função exportada em `src/lib/` e nos route handlers, e `docs/API.md` completo
- [ ] GitHub Actions: lint, verificação de tipos, testes unitários, testes das regras, build e `build-storybook` (uma story partida bloqueia o PR)
- [ ] Revisão de segurança: regras, chaves restritas, `.env` fora do Git, sem segredos nos ficheiros gerados
- [ ] Ativar o **App Check** (reCAPTCHA) para só a tua app poder usar o projeto Firebase
- [ ] Definir um alerta de orçamento no Google Cloud e um limite diário de quota para a Books API
- [ ] Acessibilidade básica: etiquetas, uso por teclado, contraste, ordem do foco
- [ ] Tratamento de erros: um limite de erro global e mensagens claras, nunca um ecrã em branco
- [ ] Apagar dados antigos e contas de teste

**Feito quando:** o CI está verde e sabes explicar cada regra do `firestore.rules`.

---

## Fase 12: Ela usa a sério

- [ ] Usar a publicação de produção da Vercel e instalar no telemóvel dela
- [ ] Deixá-la usar uma ou duas semanas
- [ ] Anotar o que a incomoda
- [ ] Corrigir os 3 maiores problemas
- [ ] Perguntar se já prefere a app à folha

**Feito quando:** ela deixa de precisar do Excel. Este é o teste que mais conta.

---

## Fase 13: Design e UX (só agora)

Tudo funciona. Agora faz-se com que seja bom de usar. Desenha **primeiro para o telemóvel** e depois adapta ao PC.

**Aprendes:** sistemas de design, layout responsivo e acabamento.

- [ ] Juntar o que gostas (3–5 apps) e o que ela gosta. Decidir um tom
- [ ] Escrever o `docs/DESIGN.md` (tom, cores, tipografia, movimento) antes de redesenhar o que quer que seja, e mantê-lo alinhado com os tokens
- [ ] Tokens de design: cores, escala de texto, espaçamentos, raios, sombras. Tema claro e escuro. Desenhá-los no Storybook (uma página _Foundations/Design tokens_) e juntar um seletor de tema à barra de ferramentas
- [ ] Juntar o **Tailwind CSS** e um conjunto de componentes acessíveis (por exemplo, shadcn/ui com Radix). Saber o que cada um faz
- [ ] Esboçar os ecrãs principais em papel, para o telemóvel e para o PC, e mostrar-lhos
- [ ] **Telemóvel:** navegação em baixo, um botão grande de "adicionar", cartões com capas, tamanhos para o polegar, áreas seguras (notch), puxar para atualizar se fizer sentido
- [ ] **PC:** barra lateral ou navegação no topo, uma grelha de capas, um painel de detalhe mais largo, atalhos de teclado
- [ ] Ecrã do leitor: uma moldura clara e feedback quando lê bem
- [ ] Estados vazio, a carregar e erro com aspeto acabado (esqueletos em vez de rodas)
- [ ] Pequenas animações e transições que respeitam "reduzir movimento"
- [ ] Tipografia, ícone da app, ecrã de abertura e uma imagem `og`
- [ ] Rever a acessibilidade (contraste, foco, leitor de ecrã), agora com o addon de a11y do Storybook em todas as stories
- [ ] Ver cada story em larguras de telemóvel e de PC com a barra de viewport do Storybook
- [ ] Desempenho: Lighthouse acima de 90 no telemóvel, imagens com o tamanho certo, tipos de letra bem carregados
- [ ] Testar em telemóveis pequenos e grandes, num tablet e no PC
- [ ] Refazer a atribuição da Google no formato oficial

**Feito quando:** ela diz que é agradável de usar e o Lighthouse passa.

---

## Fase 14: Lançamento

- [ ] Publicar em produção a cada push para o `main` com a integração da Vercel com o GitHub (o GitHub Actions só corre as verificações)
- [ ] Domínio próprio, se quiseres, com HTTPS (e atualizar os domínios autorizados e os URIs de redirecionamento do OAuth)
- [ ] Confirmar as pré-visualizações que a Vercel cria em cada pull request (os endereços mudam, por isso o login falha lá a menos que o domínio esteja autorizado no Firebase)
- [ ] Uma página com uma nota de privacidade: o que é guardado e onde
- [ ] README com capturas de ecrã e as decisões que tomaste
- [ ] Exportar uma cópia de segurança antes de cada mudança grande

---

## Mais tarde, só se ela pedir

- Publicar na Play Store com uma Trusted Web Activity ou o Capacitor
- Objetivos e lembretes de leitura
- Recomendações e listas de leitura
- Partilhar um livro terminado ou uma review
- Passar para Postgres se os dados começarem a precisar

## Rotina para cada tarefa

1. Escolhe uma caixa.
2. Escreve em 2–3 frases o que vais fazer.
3. Se for uma regra ou um cálculo, escreve primeiro um teste.
4. Implementa.
5. Corre os testes e experimenta no telemóvel.
6. Pede uma revisão e percebe cada sugestão antes de a aplicar.
7. Faz um commit pequeno e marca a caixa.
