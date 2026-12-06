# CLAUDE.md

**Lê este ficheiro e o [ROADMAP.md](ROADMAP.md) primeiro**, antes de qualquer tarefa. Confirma que o trabalho cabe nos dois. O [ROADMAP.pt.md](ROADMAP.pt.md) diz o mesmo em português.

@AGENTS.md

O projeto é **JustRead**, uma app de biblioteca pessoal (PWA, Next.js + TypeScript + Firebase). A app é **bilingue (`en` e `pt`)**, com `next-intl`.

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
