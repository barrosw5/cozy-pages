# API

Todos os endpoints (route handlers em `src/app/api/` e chamadas a serviços externos como o Google Books ou a Open Library) ficam documentados aqui: método, caminho, autenticação, pedido, respostas e códigos de erro, com um exemplo.

Alterar um endpoint implica atualizar este ficheiro no mesmo PR.

## Modelo de cada endpoint

```
### MÉTODO /caminho

- **Autenticação:** nenhuma | token Firebase | ...
- **Pedido:** parâmetros, query, corpo
- **Respostas:** 200 { ... }
- **Erros:** 400 ..., 404 ..., 502 ...
- **Exemplo:** curl ...
```

## Endpoints

Os endpoints são chamados só pela app, com a pessoa autenticada. Em ambos, a prova de quem é a pessoa é o ID token do Firebase no cabeçalho `Authorization: Bearer <token>`, verificado com a verificação da própria Google (`identitytoolkit.googleapis.com/v1/accounts:lookup`), sem segredos nem bibliotecas novas.

### GET /api/books/lookup

Procura um livro pelo ISBN no Google Books (com a chave só no servidor, `GOOGLE_BOOKS_KEY`) e na Open Library, e junta o que cada um encontrou: o primeiro preenche cada campo e o outro completa o que faltar.

- **Autenticação:** ID token do Firebase (`Authorization: Bearer <token>`)
- **Pedido:** query `isbn`: um ISBN-10 ou ISBN-13, com ou sem hífenes
- **Respostas:** 200 `{ "result": { "isbn": "9780141439518", "title": "...", "authors": ["..."], "publisher": "...", "publishedYear": 2003, "pageCount": 435, "genres": ["..."], "covers": [{ "source": "google" | "openlibrary", "url": "https://..." }] } }`. Só se guardam factos e endereços de capas: as sinopses do Google não são devolvidas (mostrar, não copiar).
- **Erros:** 400 `invalid_isbn` (formato ou dígito de controlo errado), 401 `unauthorized` (sem token ou token inválido), 404 `not_found` (nenhum fornecedor conhece o ISBN), 502 `unavailable` (um fornecedor falhou e nenhum outro encontrou o livro: não se sabe se existe)
- **Exemplo:** `curl -H "Authorization: Bearer $TOKEN" "https://cozy-pages.vercel.app/api/books/lookup?isbn=978-0-14-143951-8"`
- **Chamadas externas:** `GET https://www.googleapis.com/books/v1/volumes?q=isbn:<isbn13>&maxResults=1&key=...` (a chave tem de ter a Books API ativada no projeto; sem isso a Google responde 403 e a procura segue só na Open Library) e `GET https://openlibrary.org/api/books?bibkeys=ISBN:<isbn13>&format=json&jscmd=data` (sem chave).

### GET /api/books/find

Procura livros por palavras (o título, parte dele, com o autor se quiser) no Google Books (com a chave só no servidor) e na Open Library, para a pessoa escolher o certo numa lista ao adicionar um livro. Ao contrário de `/api/books/search`, devolve vários candidatos e não tenta ter certeza de qual é. A app só pergunta quando a pessoa envia o formulário, nunca a cada tecla (a Open Library pede no máximo um pedido por segundo).

- **Autenticação:** ID token do Firebase (`Authorization: Bearer <token>`)
- **Pedido:** query `q` (obrigatória, 2 a 200 caracteres)
- **Respostas:** 200 `{ "results": [{ "isbn": "9780141439518" | "", "title": "...", "authors": ["..."], "publishedYear": 1813, "covers": [{ "source": "google" | "openlibrary", "url": "https://..." }] }] }` com até 8 livros (lista vazia se nada corresponde). O `isbn` é o primeiro válido que o fornecedor indica (em ISBN-13), ou vazio. Só se usam factos e endereços de capas; as sinopses não são devolvidas.
- **Erros:** 400 `invalid_query` (menos de 2 caracteres), 401 `unauthorized`, 502 `unavailable` (um fornecedor falhou e nenhum outro encontrou nada)
- **Exemplo:** `curl -H "Authorization: Bearer $TOKEN" "https://cozy-pages.vercel.app/api/books/find?q=pride%20and%20prejudice"`
- **Chamadas externas:** `GET https://www.googleapis.com/books/v1/volumes?q=<texto>&maxResults=8&printType=books&key=...` e `GET https://openlibrary.org/search.json?q=<texto>&limit=8&fields=title,author_name,cover_i,first_publish_year,isbn` (sem chave).

### GET /api/books/search

Procura um livro pelo título e pelo autor (Google Books com a chave só no servidor, e Open Library `search.json`), para dar capa aos livros que vieram de uma folha de cálculo. Há dois níveis de certeza: **`sure`** (o título é o mesmo, aceitando um subtítulo depois dele, e, havendo autor, o apelido dele aparece entre os autores do resultado) e **`close`** (um título muito parecido, com uma palavra a mais ou a menos como "Os Maias" para "Maias", ou uma gralha numa palavra comprida como "Perconceito", **e** o mesmo autor; sem autor para confirmar não há `close`). Um `sure` é sempre preferido a um `close`. Nada mais é devolvido: uma capa errada é pior do que nenhuma, e quem usa um `close` deve mostrá-lo a quem decide antes de o guardar.

- **Autenticação:** ID token do Firebase (`Authorization: Bearer <token>`)
- **Pedido:** query `title` (obrigatória, até 300 caracteres) e `author` (opcional, até 200)
- **Respostas:** 200 `{ "match": "sure" | "close", "result": { "isbn": "", "title": "...", "authors": ["..."], "publishedYear": 1899, "covers": [{ "source": "google" | "openlibrary", "url": "https://..." }] } }` (o `isbn` vem vazio: a procura não o pediu). Só se usam factos e endereços de capas; as sinopses não são devolvidas nem guardadas.
- **Erros:** 400 `invalid_title` (sem título), 401 `unauthorized`, 404 `not_found` (nenhuma correspondência certa), 502 `unavailable` (um fornecedor falhou e nenhum outro encontrou o livro)
- **Exemplo:** `curl -H "Authorization: Bearer $TOKEN" "https://cozy-pages.vercel.app/api/books/search?title=Dom%20Casmurro&author=Machado%20de%20Assis"`
- **Chamadas externas:** `GET https://www.googleapis.com/books/v1/volumes?q=intitle:<título> inauthor:<autor>&maxResults=5&key=...` e `GET https://openlibrary.org/search.json?title=...&author=...&limit=5&fields=title,author_name,cover_i,first_publish_year` (sem chave). A Open Library pede no máximo um pedido por segundo e que não se use como base de dados de terceiros: por isso a app procura as capas devagar, uma de cada vez (cerca de 1,1 s entre pedidos, e pesquisando a frase exata do título e do autor), só para os livros importados que não têm capa, e guarda apenas o endereço da capa. Não se envia nenhum dado pessoal aos fornecedores além do título e do autor.

### GET /api/covers

Entrega uma capa através do nosso servidor, para o navegador poder ler os píxeis e tirar a cor da lombada (as capas do Google não enviam cabeçalhos CORS). Só aceita endereços `https` de `books.google.com`, `books.googleusercontent.com`, `covers.openlibrary.org` e `archive.org` (e subdomínios); os redirecionamentos são seguidos à mão e cada um tem de estar na lista.

- **Autenticação:** ID token do Firebase (`Authorization: Bearer <token>`)
- **Pedido:** query `url`: o endereço da capa
- **Respostas:** 200 com a imagem (`image/*`, até 3 MB, `Cache-Control: private, max-age=86400`)
- **Erros:** 400 `forbidden` (endereço fora da lista), 401 `unauthorized`, 404 `not_found`, 413 `too_big`, 502 `not_image` ou `failed`
- **Exemplo:** `curl -H "Authorization: Bearer $TOKEN" "https://cozy-pages.vercel.app/api/covers?url=https%3A%2F%2Fcovers.openlibrary.org%2Fb%2Fid%2F647501-L.jpg" -o capa.jpg`

**Sinopses:** não se importam. As da Google não se podem guardar, e a Open Library não indica, nas páginas de licença e de API, nenhuma licença para as descrições (só diz que o Internet Archive não reclama direitos novos, podendo haver direitos de terceiros). Enquanto isso não mudar, a sinopse é só o que a própria pessoa escreve.

**Termos da Google Books:** a página dos termos não pôde ser lida automaticamente (é desenhada no navegador), por isso a regra é a prudente: guardam-se só factos (título, autores, editora, ano, páginas, géneros) e o endereço da capa, que é mostrada a partir da origem e nunca copiada para o nosso armazenamento. A sinopse do Google não é guardada. Se quiseres guardar mais, lê primeiro os termos atuais.

## Rotas de metadados (SEO)

Não recebem dados e não precisam de autenticação; são geradas pelo Next.js a partir de `src/app/`.

### GET /sitemap.xml

- **Autenticação:** nenhuma
- **Pedido:** nenhum
- **Respostas:** 200, XML com a página inicial em cada idioma (`/pt`, `/en`), cada uma com `xhtml:link` (hreflang) para a outra
- **Erros:** nenhum
- **Exemplo:** `curl https://cozy-pages.vercel.app/sitemap.xml`

### GET /robots.txt

- **Autenticação:** nenhuma
- **Pedido:** nenhum
- **Respostas:** 200, texto: tudo permitido exceto `/pt|en/library`, `/books`, `/w` (listas partilhadas), `/try` e `/login`; indica o sitemap
- **Erros:** nenhum
- **Exemplo:** `curl https://cozy-pages.vercel.app/robots.txt`

### GET /manifest.webmanifest

- **Autenticação:** nenhuma
- **Pedido:** nenhum
- **Respostas:** 200, JSON do manifesto da aplicação (nome, `start_url: "/library"`, `display: "standalone"`, cores e três ícones: 192, 512 e 512 "maskable"), gerado pelo Next.js a partir de `src/app/manifest.ts`. É o que torna a app instalável no ecrã inicial.
- **Erros:** nenhum
- **Exemplo:** `curl https://cozy-pages.vercel.app/manifest.webmanifest`

### GET /sw.js

- **Autenticação:** nenhuma
- **Pedido:** nenhum
- **Respostas:** 200, JavaScript do service worker (`text/javascript`), com `Cache-Control: no-cache, max-age=0` (o navegador tem de o verificar sempre, ou uma atualização nunca chegava) e `Service-Worker-Allowed: /`. Leva a versão do deploy (`VERCEL_GIT_COMMIT_SHA`), por isso cada deploy é um ficheiro diferente e o navegador instala a versão nova.
- **Erros:** nenhum
- **Exemplo:** `curl -i https://cozy-pages.vercel.app/sw.js`

### GET /{locale}/opengraph-image

- **Autenticação:** nenhuma
- **Pedido:** `locale` = `pt` ou `en`
- **Respostas:** 200, imagem PNG de 1200×630 usada ao partilhar a página inicial
- **Erros:** 404 se o idioma não existir
- **Exemplo:** `curl -o share.png https://cozy-pages.vercel.app/en/opengraph-image`

O endereço público vem de `NEXT_PUBLIC_SITE_URL` (com o endereço da Vercel por omissão).
