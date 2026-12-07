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

### GET /api/covers

Entrega uma capa através do nosso servidor, para o navegador poder ler os píxeis e tirar a cor da lombada (as capas do Google não enviam cabeçalhos CORS). Só aceita endereços `https` de `books.google.com`, `books.googleusercontent.com`, `covers.openlibrary.org` e `archive.org` (e subdomínios); os redirecionamentos são seguidos à mão e cada um tem de estar na lista.

- **Autenticação:** ID token do Firebase (`Authorization: Bearer <token>`)
- **Pedido:** query `url`: o endereço da capa
- **Respostas:** 200 com a imagem (`image/*`, até 3 MB, `Cache-Control: private, max-age=86400`)
- **Erros:** 400 `forbidden` (endereço fora da lista), 401 `unauthorized`, 404 `not_found`, 413 `too_big`, 502 `not_image` ou `failed`
- **Exemplo:** `curl -H "Authorization: Bearer $TOKEN" "https://cozy-pages.vercel.app/api/covers?url=https%3A%2F%2Fcovers.openlibrary.org%2Fb%2Fid%2F647501-L.jpg" -o capa.jpg`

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
- **Respostas:** 200, texto: tudo permitido exceto `/pt|en/library`, `/books`, `/try` e `/login`; indica o sitemap
- **Erros:** nenhum
- **Exemplo:** `curl https://cozy-pages.vercel.app/robots.txt`

### GET /{locale}/opengraph-image

- **Autenticação:** nenhuma
- **Pedido:** `locale` = `pt` ou `en`
- **Respostas:** 200, imagem PNG de 1200×630 usada ao partilhar a página inicial
- **Erros:** 404 se o idioma não existir
- **Exemplo:** `curl -o share.png https://cozy-pages.vercel.app/en/opengraph-image`

O endereço público vem de `NEXT_PUBLIC_SITE_URL` (com o endereço da Vercel por omissão).
