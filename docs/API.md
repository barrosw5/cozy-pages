# API

Todos os endpoints (route handlers em `src/app/api/` e chamadas a serviços externos como o Google Books ou a PORBASE) ficam documentados aqui: método, caminho, autenticação, pedido, respostas e códigos de erro, com um exemplo.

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

Ainda nenhum endpoint de dados. O primeiro aparece na passo 8 do roadmap (Google Books através de um route handler, com a chave só no servidor).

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
