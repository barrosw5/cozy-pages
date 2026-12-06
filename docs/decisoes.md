# Decisões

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

## Camadas do código

O código está em camadas. Cada uma só fala com a que está logo abaixo, nunca com as de cima.

```
page.tsx (src/app/)  →  componente (src/components/)  →  hook (src/hooks/)  →  src/lib/
```

| Camada                         | O que faz                                                                          | O que não faz                                                 |
| ------------------------------ | ---------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `page.tsx`                     | Casca vazia: só junta componentes                                                  | Sem estado, sem lógica, sem chamadas a dados                  |
| Componente (`src/components/`) | Mostra dados e envia eventos. Chama o seu próprio hook                             | Sem regras de negócio nem acesso direto ao Firebase           |
| Hook (`src/hooks/`)            | Estado e lógica de um componente. Chama o `lib/`                                   | Não desenha UI                                                |
| `src/lib/`                     | Regras, tipos, schemas zod, repositório (`lib/repo/`), fontes externas, ISBN e CSV | Não sabe nada de React. É o único sítio que toca no Firestore |

Pastas de `src/components/`: uma por funcionalidade (por exemplo `library/`), mais `layout/` (estrutura da app e navegação), `shared/` (peças reutilizadas entre funcionalidades), `ui/` (primitivas como botões e inputs) e `fixtures/` (dados para stories e testes).

Nunca criar `src/pages/`: ligaria o antigo Pages Router.

## A app é bilingue (`pt` e `en`)

**Decisão:** sim. Usa-se o `next-intl`, com o português de Portugal como idioma por omissão.

- **Rotas com prefixo sempre:** `/pt/...` e `/en/...`. O `/` redireciona para o idioma do browser (`Accept-Language`) e cai em `pt` se for outro. O `src/proxy.ts` faz esse redirecionamento (no Next 16 o `middleware.ts` chama-se `proxy.ts`).
- **Porquê prefixos e não cookie:** páginas estáticas por idioma (`generateStaticParams`), que funcionam com `cacheComponents` e com a cache offline da PWA.
- **Mensagens** em `src/i18n/messages/{pt,en}.json`. Um teste (`messages.test.ts`) falha se as chaves não forem as mesmas nos dois.
- **Textos:** nunca escritos nos componentes. Tudo passa por `t('chave')`. Datas, números e preços formatam-se com `Intl`.
- **Custo de mudar:** é barato agora e caro depois de haver ecrãs, por isso ficou decidido na Fase 0.

## Storybook e testes

- **Storybook** com `@storybook/nextjs-vite` e os addons `addon-vitest` e `addon-a11y`. O Chromatic ficou de fora (serviço externo que não usamos).
- **Vitest** tem dois projetos: `unit` (código sem React, em Node) e `storybook` (cada story corre como teste num Chromium real, com o Playwright). `pnpm test` corre os dois.
- O Tailwind no Storybook usa `@tailwindcss/vite`; no Next continua a usar o Turbopack.
- O idioma das stories escolhe-se na barra de ferramentas e nenhuma story o fixa.
- Antes de correr os testes das stories pela primeira vez numa máquina nova: `npx playwright install chromium`.
