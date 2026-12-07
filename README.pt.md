# Cozypages

![Estado](https://img.shields.io/badge/Estado-Em%20desenvolvimento-orange)
![Web](https://img.shields.io/badge/Web-PWA-5A0FC8?logo=pwa&logoColor=white)
![UI](https://img.shields.io/badge/UI-Next.js%20%2B%20React-000000?logo=nextdotjs&logoColor=white)
![Linguagem](https://img.shields.io/badge/Linguagem-TypeScript-3178C6?logo=typescript&logoColor=white)
![Estilo](https://img.shields.io/badge/Estilo-Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Dados](https://img.shields.io/badge/Dados-Firebase-FFCA28?logo=firebase&logoColor=black)
![Alojamento](https://img.shields.io/badge/Alojamento-Vercel-000000?logo=vercel&logoColor=white)
![Testes](https://img.shields.io/badge/Testes-Vitest%20%2B%20Storybook-6E9F18?logo=vitest&logoColor=white)
![Modo](https://img.shields.io/badge/Modo-Offline--first-444)

[English](README.md) · **Português**

Uma biblioteca pessoal de livros que funciona no telemóvel e no computador, mesmo sem internet. Adicionas um livro escrevendo o ISBN ou lendo o código de barras, manténs a tua wishlist e vês o que já leste.

## Porquê

Uma folha de cálculo serve até estares numa livraria sem te lembrares se já tens aquele livro. O Cozypages leva a biblioteca toda contigo, abre sem internet e preenche o título, o autor e a capa a partir do ISBN.

Começou como um protótipo descartável que provou a ideia num telemóvel a sério: o login, a gravação, o leitor de código de barras, a pesquisa por ISBN e a importação de uma folha de cálculo funcionaram. Esta é a versão feita como deve ser, um passo pequeno de cada vez: vê o [roadmap](ROADMAP.pt.md).

## O que vai fazer

- **Adicionar livros depressa**: escreves o ISBN ou lês o código de barras, e o título, o autor, a editora e a capa são preenchidos.
- **Uma biblioteca tua**: estados (wishlist, tenho, a ler, lido), pesquisa, filtros, avaliação, opinião e notas.
- **Funciona sem internet**: abres, vês a biblioteca e editas livros sem ligação. As alterações sincronizam quando voltas a ter rede.
- **Wishlist partilhável**: envias um link e um amigo vê-a sem precisar de conta.
- **Importar e cópia de segurança**: trazes o teu Excel ou CSV e exportas tudo quando quiseres.
- **Dois idiomas**: português de Portugal e inglês.
- **Instalável**: adicionas ao ecrã principal e usas como uma app.

## Para programadores

- **Stack:** Next.js (App Router) + React + TypeScript em modo `strict`, Tailwind CSS, Firebase (Auth e Firestore), alojado na Vercel.
- **Porquê Firebase e não Supabase:** a única coisa que a app tem de fazer bem é funcionar offline numa livraria, e o Firestore faz isso com poucas linhas de configuração (cache local, escritas em fila, vários separadores, sincronização ao voltar a rede). Com o Supabase seria um projeto extra inteiro. Os pontos fracos (sem pesquisa de texto completo, sem joins) quase não pesam na biblioteca de uma pessoa, e a camada de repositório faz com que trocar custe semanas, e não uma reescrita.
- **Porquê a Vercel para a app:** os route handlers dão código de servidor sem custo, por isso a chave da Google Books fica no servidor e as procuras de livros e as capas passam pelos nossos próprios endpoints. O Firebase só dá o Auth e o Firestore.
- **Camadas:** `page.tsx` → componente → hook → `src/lib/`. Uma página é uma casca vazia que só junta componentes. Um componente mostra dados e envia eventos, e chama o seu próprio hook para estado e lógica. O `src/lib/` não sabe nada de React e é o único sítio que toca no Firestore.
- **Dados validados:** tudo o que vem de fora (Google, CSV, Firestore) é lido com `zod`.
- **Bilingue desde o início:** `next-intl` com rotas `/pt` e `/en`. Nenhum texto está escrito nos componentes, e um teste falha se os dois ficheiros de mensagens não tiverem as mesmas chaves.
- **Testes e stories:** cada componente tem uma story por estado no Storybook, e cada story corre também como teste num browser real. A lógica pura tem testes unitários, e os fluxos que uma pessoa vê têm testes de ponta a ponta com o Playwright contra os emuladores do Firebase (`e2e/`). Ver `docs/SECURITY.md` para as regras e os passos na consola do Google Cloud.
- **Segredos:** as chaves ficam no `.env.local` e na Vercel, nunca no Git. A chave da Google Books só existe no servidor.

```
src/
├── app/            # rotas (os page.tsx são cascas vazias) e api/
├── components/     # uma pasta por funcionalidade, mais layout/, shared/ e ui/
├── hooks/
├── i18n/           # rotas e mensagens pt/en
└── lib/            # regras, tipos, repositório, fontes externas (sem React)
```

## Como começar

**Requisitos**

- [Node.js](https://nodejs.org) 26 e [pnpm](https://pnpm.io) (as versões exatas estão fixas em `.node-version` e `package.json`)
- Um projeto Firebase, mais o [Firebase CLI](https://firebase.google.com/docs/cli) e um JDK para os emuladores (a partir do passo do Firebase do roadmap)

**Passos**

```powershell
git clone https://github.com/barrosw5/cozy-pages.git
cd cozy-pages
pnpm install
copy .env.example .env.local   # depois preenche os valores
pnpm dev                       # http://localhost:3000
```

**Scripts**

```powershell
pnpm test              # testes unitários e as stories do Storybook, como testes
pnpm storybook         # os componentes, um estado de cada vez
pnpm lint              # ESLint
pnpm typecheck         # TypeScript
pnpm build             # build de produção
pnpm test:rules        # testes das regras do Firestore e do repositório (arranca o emulador; precisa de JDK)
pnpm test:e2e          # testes de ponta a ponta: compila a app para os emuladores e corre o Playwright neles (precisa de JDK)
pnpm check:secrets     # depois de `pnpm build:e2e`: nenhum segredo do servidor no que o navegador descarrega
pnpm emulators         # emuladores do Firebase (Auth e Firestore)
```

Na primeira vez numa máquina nova, corre `npx playwright install chromium` para as stories poderem correr como testes.

## Privacidade

- Cada pessoa só lê e escreve os seus próprios livros: as regras do Firestore negam tudo o resto.
- As folhas de cálculo reais dela e os dados pessoais nunca vão para o Git.
- Sem analytics.

## Documentação

- [Roadmap](ROADMAP.pt.md)
- [API](docs/API.md)
- [Design](docs/DESIGN.md)
