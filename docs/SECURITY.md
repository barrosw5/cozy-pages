# Segurança

Este documento explica **cada regra** do `firestore.rules`, o que protege as chaves, o que está feito no código e **o que tens de fazer à mão nas consolas** (a Google Cloud, o Firebase e a Vercel). Se mudares uma regra, muda aqui no mesmo PR.

## O modelo

- Os livros são **privados**: só a dona lê e escreve os seus, em `users/{uid}/books`.
- A única coisa pública é uma **lista de desejos partilhada**, e só enquanto a dona a partilha, por um link com um id aleatório de 128 bits.
- As chaves do Firebase no navegador (`NEXT_PUBLIC_FIREBASE_*`) **não são segredos**: identificam o projeto. O que protege os dados são as regras abaixo, o App Check e as restrições da chave. A chave da Google Books **é** um segredo e só existe no servidor.

## As regras, uma a uma

Tudo o que não está listado fica fechado (`match /{document=**}` com `allow read, write: if false`).

### `users/{uid}/books/{bookId}` (os livros)

- **Ler e apagar:** só quem tem a sessão com esse `uid` (`isOwner`). Outra pessoa, ou ninguém com sessão, não faz nada. Não há maneira de listar os livros de todos: uma consulta que não passa pelo `uid` é recusada.
- **Criar e atualizar:** o mesmo dono e o livro tem de passar `isValidBook`: só os campos conhecidos (`hasOnly`), os obrigatórios presentes (`título`, `autores`, `estado`, datas de criação e atualização), tipos e tamanhos certos (título até 300 caracteres, avaliação de 1 a 5, ISBN com 10 ou 13 dígitos, datas de leitura `AAAA`, `AAAA-MM` ou `AAAA-MM-DD` (só o ano, o mês e o ano, ou o dia), capa que é um endereço `http(s)` ou uma imagem `data:` de até 200 000 caracteres, no máximo 10 géneros e 50 leituras anteriores). Isto mantém a base de dados limpa e impede encher o armazenamento com lixo.
- **Porquê é seguro:** o `uid` vem do token de sessão, que o cliente não pode forjar. A validação espelha o `zod` de `src/lib/books.ts` (as regras não olham para dentro de listas, por isso cada leitura anterior é validada pelo `zod` na app).

### `users/{uid}/series/{seriesId}` (as coleções)

- **Ler e apagar:** só a dona. **Criar e atualizar:** a dona e `isValidSeries` (nome de 1 a 200 caracteres, total de volumes de 1 a 999 se existir, mais nada).
- **Porquê é seguro:** igual aos livros; nunca é público.

### `users/{uid}/genres/{genreId}` (os tipos dela)

- **Ler e apagar:** só a dona. **Criar e atualizar:** a dona e `isValidGenreSetting`: o id é um tipo da app (só letras) ou um tipo dela (`c-` e 8 a 32 letras e números), só `name` (1 a 60 caracteres), `hidden` (verdadeiro ou falso) e `updatedAt`, e um tipo dela tem sempre nome.
- **Porquê é seguro:** igual aos livros; nunca é público. A cópia pública da lista de desejos leva só os tipos da app, nunca os nomes que ela escreveu.

### `shares/{shareId}` (o link da lista de desejos)

- **`get` (ler um link que se conhece): qualquer pessoa**, mesmo sem conta. O segredo é o próprio id (22 caracteres de 128 bits aleatórios do `crypto`): quem tem o link vê, quem não tem não o adivinha. Este documento só guarda `{ ownerUid, createdAt }`, nada de livros.
- **`list`:** só quem tem sessão **e** só os links que são seus (`resource.data.ownerUid == request.auth.uid`). Ninguém consegue listar os links dos outros. A dona precisa disto para encontrar o seu.
- **`create`:** exige sessão e `isValidShare`: o id tem entre 20 e 128 caracteres (não se criam ids curtos e adivinháveis) e **`ownerUid` tem de ser o `uid` de quem cria**. Assim ninguém cria um link em nome de outra pessoa, nem reabre as cópias de um link antigo dela.
- **`update`:** não existe. Um link nunca muda de dona.
- **`delete`:** só a dona. Apagar fecha as cópias de imediato (ver abaixo).

### `users/{uid}/shares/{shareId}/books/{bookId}` (as cópias públicas)

- **Ler:** a dona sempre; qualquer pessoa só **enquanto o link existe e é dessa dona** (`exists(...)` e `ownerUid == uid`). Parar de partilhar apaga o link e as cópias deixam logo de se ver.
- **Criar e atualizar:** só a dona e `isValidCopy`: só factos (título, autores, ISBN, editora, ano, páginas, géneros, endereço da capa, cor da lombada). **Nunca** notas, avaliação, sinopse nem a imagem que ela escolheu no aparelho. Se a app tentar mandar mais, a regra recusa.
- **Apagar:** só a dona.
- **Porquê assim:** as cópias vivem debaixo da dona, por isso as escritas dela não precisam de ler o link (o Firestore limita esses acessos a 20 por lote).

## Testes das regras

Cada regra tem testes contra o emulador em `src/lib/repo/*.rules.test.ts` (`pnpm test:rules`, também no CI): o dono faz tudo, outra pessoa e quem não tem sessão não fazem nada, ninguém lista, campos a mais ou de menos, tipos errados, links com id curto ou em nome de outra pessoa, cópias com notas, e o fecho imediato ao parar de partilhar.

## Chaves e segredos

- **`GOOGLE_BOOKS_KEY`** só é lida nos route handlers (`src/app/api/**`), que correm no servidor, e nunca começa por `NEXT_PUBLIC_`. Um teste (`src/lib/secrets.test.ts`) falha se for lida noutro sítio ou se uma variável com cara de segredo começar por `NEXT_PUBLIC_`.
- **Nada de segredos no que o navegador descarrega:** depois do build, o CI corre `pnpm check:secrets`, que procura um valor inventado da chave em `.next/static` e `public`.
- **`.env.local` e `.env.*` nunca vão para o Git** (`.gitignore`); só o `.env.example`, sem valores.
- **Cabeçalhos** (`next.config.ts`, `src/lib/securityHeaders.ts`): `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin` e `Permissions-Policy` (só este site usa a câmara). **Não se aplicam a `/__/`** (a entrada do Firebase, servida pelo nosso domínio): o iframe de autenticação tem de poder ser incorporado e comunicar com a página; com `X-Frame-Options: DENY` a entrada com Google parava sem mensagem (o popup abria e não fazia nada). **Ainda não há CSP**: tem de ser testada com o Firebase, o popup de entrada, o 3D e as capas antes de ligar, senão parte a app.
- **As rotas `/api/books/*` e `/api/covers`** só respondem a quem traz um token de sessão válido (`verifyIdToken`). A rota das capas só vai buscar a alguns sites e segue as redireções à mão, por isso não pode ser usada para chegar a outros servidores.

## O que fazer à mão nas consolas

Não consigo fazer isto por ti (são contas tuas). Faz por esta ordem e diz-me quando estiver feito, para eu marcar no roadmap.

1. **A chave do Firebase fica sem restrição de aplicações, por decisão.** É pública por natureza (vai no código de qualquer app Firebase) e o que protege os dados são as regras e o App Check. Restringi-la por referenciadores HTTP **partiu a entrada com Google** (o popup ficava a carregar), porque os pedidos do auxiliar de autenticação saem de endereços do projeto (`firebaseapp.com`, a cópia em `/__/auth`) que são fáceis de esquecer na lista. Fica só a restrição de API que o Firebase criou (as 25 APIs). O custo de não a restringir: quem copiar a chave pode gastar quota das APIs listadas (por exemplo criar contas) em nome do projeto; o App Check (quando estiver ligado) e o alerta de orçamento limitam isso. Se um dia quiseres restringir, faz um endereço de cada vez e testa a entrada em cada passo.
2. **Chave da Google Books** (outra chave): restrição de API só à Books API. Como corre no servidor da Vercel (sem IP fixo e sem referenciador), **não leva restrição de aplicações** (uma restrição por referenciadores faria a Google recusar os pedidos do servidor).
3. **Quota diária da Books API** (APIs e serviços > Books API > Quotas): põe um limite diário baixo (por exemplo 1 000 pedidos por dia). Qualquer conta Google consegue entrar e chamar `/api/books/*`, por isso **a quota é o limite real do custo e do abuso**.
4. **Alerta de orçamento** (Faturação > Orçamentos e alertas): cria um orçamento pequeno (por exemplo 5 € por mês) com alertas a 50 %, 90 % e 100 %, enviados para o teu e-mail.
5. **App Check:**
   - No Firebase Console > App Check > Apps > Web, regista a app com **reCAPTCHA v3** e copia a _site key_.
   - Mete-a em `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` no `.env.local` e nas definições da Vercel (muda só no build, por isso faz um novo deploy).
   - Em desenvolvimento a app imprime um _debug token_ na consola do navegador: regista-o em App Check > Apps > Gerir tokens de depuração.
   - **Deixa a imposição desligada** (_Unenforced_) uns dias e vê as métricas de App Check (pedidos verificados contra não verificados). Só quando quase tudo estiver verificado, liga a imposição para o Firestore. Ligar cedo demais deixa-te sem acesso aos teus livros.
   - Fora do âmbito: as rotas `/api` ainda não verificam o App Check (a quota e o token de sessão são o limite delas).
6. **Publicar as regras** quando mudarem: `firebase deploy --only firestore:rules` (o CI não as publica).
