[English](ROADMAP.md) | **Português**

# ROADMAP: JustRead, app de biblioteca de livros (PWA, Next.js + TypeScript + Firebase)

Um passo grande de cada vez, por ordem. Marca `[x]` quando funciona. Cada passo acaba com algo que se pode usar.

As regras do projeto estão no [CLAUDE.md](CLAUDE.md).

## 1. Base do projeto

- [x] Fechar o protótipo (site desligado, regras do Firestore fechadas, chaves novas)
- [x] Ferramentas instaladas (Node, pnpm, Firebase CLI, JDK, Vercel)
- [x] App Next.js com TypeScript `strict`, Prettier, Vitest, Storybook e `next-intl` (`pt` e `en`)
- [x] Publicada na Vercel e com `CLAUDE.md`, versões fixas e a estrutura de pastas
- [x] CI no GitHub Actions e `main` protegido (só entra por pull request com o CI verde)

**Feito quando:** um pull request só entra com o CI verde e a página inicial está online.

## 2. Firebase e login

- [x] Ligar o Firebase à app, com o Firestore a guardar offline
- [x] Emuladores de Auth e Firestore para desenvolver
- [ ] Entrar com Google e sair, com as páginas protegidas
- [ ] Fazer o login funcionar no domínio da Vercel e no iPhone

**Feito quando:** entras no PC e no telemóvel, no endereço real, e vês o teu `uid`.

## 3. Dados e segurança

- [ ] Definir o que é um livro (só o título é obrigatório) e os estados: wishlist, tenho, a ler, lido
- [ ] Tipos e schemas `zod`, e a camada de repositório sobre o Firestore
- [ ] Regras do Firestore: cada pessoa só lê e escreve os seus livros
- [ ] Testes das regras com o emulador e testes dos schemas

**Feito quando:** os testes passam e não consegues ler os livros de outra pessoa, mesmo a tentar.

## 4. Biblioteca

- [ ] Adicionar, ver, editar e apagar um livro à mão
- [ ] Lista com estados de carregamento, vazio e erro, e mudança rápida de estado
- [ ] Pesquisa (sem acentos e sem maiúsculas), filtros, ordenação e "mostrar mais"
- [ ] Marcar o que ainda não sincronizou, e testar a edição sem internet

**Feito quando:** ela adiciona, encontra e edita um livro sem ajuda, e o que edita offline não se perde.

## 5. Adicionar por ISBN e por código de barras

- [ ] Validar e converter ISBN (10 ↔ 13)
- [ ] Route handler que consulta a Google Books com a chave só no servidor, protegido para só utilizadores com sessão
- [ ] Capas (a dela, Google, Open Library) e, se der, a PORBASE para as editoras
- [ ] Ecrã de pesquisa por ISBN que preenche o livro, avisa de duplicados e não apaga o que ela escreveu
- [ ] Leitor de código de barras com a câmara, com o ISBN escrito à mão como alternativa
- [ ] Testar no Android e no iPhone

**Feito quando:** adicionas 20 livros dela por ISBN ou câmara e quase todos ficam com título, autor e capa.

## 6. Importar e cópia de segurança

- [ ] Exportar tudo para JSON e CSV, e restaurar a partir de JSON
- [ ] Importar o CSV dela, com pré-visualização dos erros e deteção de duplicados
- [ ] Capas e sinopses para os livros importados, a partir do título e autor

**Feito quando:** os livros dela estão na app, o total bate com a folha e o restauro funciona.

## 7. Wishlist partilhada

- [ ] Link com um id aleatório, que ela pode criar e deixar de partilhar
- [ ] Página só de leitura, em tempo real, que abre sem conta
- [ ] Regras e testes: quem tem o link vê, ninguém lista, só a dona escreve

**Feito quando:** uma amiga abre o link sem conta e vê as alterações em tempo real.

## 8. Leitura

- [ ] Datas, avaliação, opinião, página atual e notas
- [ ] Releituras e séries
- [ ] Estatísticas (livros por ano e por género, páginas lidas) e resumo do ano

**Feito quando:** os números batem com uma contagem à mão de uma amostra.

## 9. PWA que funciona offline

- [ ] Manifesto, ícones e instalação no ecrã principal
- [ ] Service worker que deixa a app abrir sem internet e avisa quando há versão nova
- [ ] Testar em modo avião, com dois aparelhos e com um conflito de edição

**Feito quando:** a app instalada abre e funciona offline no telemóvel dela e no teu.

## 10. Qualidade e segurança

- [ ] Testes de ponta a ponta com o Playwright contra os emuladores
- [ ] Revisão de segurança: regras, chaves restritas, nada de segredos no build
- [ ] App Check, alerta de orçamento e limite diário da Books API
- [ ] Acessibilidade e tratamento de erros (nunca um ecrã em branco)

**Feito quando:** o CI está verde e sabes explicar cada regra do `firestore.rules`.

## 11. Design e UX

- [ ] Escolher um tom e escrever o `docs/DESIGN.md`
- [ ] Tokens de design (cores, tipografia, espaçamento), tema claro e escuro
- [ ] Telemóvel primeiro: navegação em baixo, botão de adicionar grande, cartões com capas
- [ ] PC: navegação lateral, grelha de capas, atalhos de teclado
- [ ] Estados vazios, de carregamento e de erro bem acabados, animações discretas
- [ ] Lighthouse acima de 90 no telemóvel

**Feito quando:** ela diz que é agradável de usar.

## 12. Lançamento e uso real

- [ ] Instalar no telemóvel dela e deixá-la usar uma ou duas semanas
- [ ] Corrigir os 3 maiores problemas
- [ ] Domínio próprio (se quiseres) e uma nota de privacidade
- [ ] README com capturas de ecrã

**Feito quando:** ela deixa de precisar do Excel.

## Mais tarde, só se ela pedir

- Publicar na Play Store
- Objetivos e lembretes de leitura
- Recomendações e listas de leitura
- Partilhar um livro terminado ou uma opinião
