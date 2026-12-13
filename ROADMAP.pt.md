[English](ROADMAP.md) | **Português**

# ROADMAP: Cozypages, app de biblioteca de livros (PWA, Next.js + TypeScript + Firebase)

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
- [x] Entrar com Google e sair, com as páginas protegidas
- [x] Fazer o login funcionar no domínio da Vercel e no iPhone

**Feito quando:** entras no PC e no telemóvel, no endereço real, e vês o teu `uid`.

## 3. Tema claro e escuro

- [x] Tokens de cor (fundo, texto, destaque...) como variáveis CSS em `globals.css`, cada uma com um valor claro e um escuro, usadas pelas classes do Tailwind
- [x] Seguir o tema do sistema por omissão, com um seletor (sistema, claro, escuro) que fica guardado e não pisca o tema errado ao carregar
- [x] Todos os componentes ficam bem nos dois temas
- [x] Storybook: um seletor de tema como opção global na barra de ferramentas (ao lado do idioma), aplicado a todas as stories
- [x] Verificar o contraste nos dois temas com o addon a11y do Storybook

**Feito quando:** consegues alternar entre claro e escuro na app e no Storybook, e nenhum componente fica mal em nenhum deles.

## 4. Dados e segurança

- [x] Definir o que é um livro (só o título é obrigatório) e os estados: wishlist, tenho, a ler, lido
- [x] Tipos e schemas `zod`, e a camada de repositório sobre o Firestore
- [x] Regras do Firestore: cada pessoa só lê e escreve os seus livros
- [x] Testes das regras com o emulador e testes dos schemas

**Feito quando:** os testes passam e não consegues ler os livros de outra pessoa, mesmo a tentar.

## 5. Nome e design

- [x] Escolher um nome novo (JustRead já é usado): Cozypages, com o nome, o domínio e o nome no GitHub livres
- [x] Escolher um tom e uma ideia principal que não se pareça com as outras apps (primeira ideia: prateleiras com as lombadas dos livros, onde a lombada abre para mostrar a capa, a sinopse e a avaliação; grelha de cartões e carrossel horizontal como outras vistas; as duas saíram depois para dar lugar a três páginas, ver o passo 14)
- [x] Escrever o `docs/DESIGN.md` e juntar os tokens de design para tipografia, espaçamento, cantos e movimento (as cores e os temas são o passo 3)
- [x] Mudar o nome da app em todo o lado (textos, repositório, Vercel, nome no Firebase)
- [x] Trocar o seletor de tema por um ciclo de dia e noite que segue o relógio de quem visita: o sol, a lua e um candeeiro iluminam as estantes 3D, e as cores da página mudam com eles (substitui o seletor do passo 3)
- [x] Estantes abertas em 3D (Three.js) com ecrã de loading, livros que avançam um pouco ao toque e a cor da lombada tirada da capa

**Feito quando:** o nome e o aspeto estão escolhidos, escritos no `docs/DESIGN.md` e disponíveis como tokens.

## 6. Biblioteca

- [x] Adicionar, ver, editar e apagar um livro à mão
- [x] Ao clicar num livro na estante: ele vem ter connosco, com um cartão curto (título, autor, coleção, tipo, a avaliação dela, estado, datas e notas) e um botão "Editar"
- [x] Uma página dedicada a cada livro (`/books/[id]`) onde se pode editar todos os campos
- [x] Mudar a ordem dos livros arrastando um livro para outro sítio (na estante; com o teclado, Alt e as setas) e guardar a ordem dela
- [x] Lista com estados de carregamento, vazio e erro, e mudança rápida de estado
- [x] Pesquisa (sem acentos e sem maiúsculas) e um menu para escolher o que ver, na página da lista (a estante mostra todos os livros)
- [x] Marcar o que ainda não sincronizou, e testar a edição sem internet

**Feito quando:** ela adiciona, encontra e edita um livro sem ajuda, e o que edita offline não se perde.

## 7. Página inicial e SEO

- [x] Uma página inicial pública que explica o que é a app e para que serve, como uma página de produto, com "Experimentar" e "Entrar"
- [x] Se ela já tem sessão iniciada, a página inicial vai logo para a sua biblioteca
- [x] Decidir o que é o "Experimentar" (uma demonstração com livros de exemplo e sem conta, ou só o login) e fazê-lo
- [x] SEO: título e descrição em cada idioma, `hreflang`, imagem para partilha, `sitemap.xml`, `robots.txt` e dados estruturados, a funcionar no domínio da Vercel
- [ ] Juntar o site ao Google Search Console e confirmar que fica indexado

**Feito quando:** o Lighthouse SEO está a 100 e o Search Console mostra a página inicial indexada.

## 8. Adicionar por ISBN e por código de barras

- [x] Validar e converter ISBN (10 ↔ 13)
- [x] Route handler que consulta a Google Books com a chave só no servidor, protegido para só utilizadores com sessão
- [x] Capas (a dela, Google, Open Library); a cor da lombada é tirada uma vez através do nosso servidor
- [x] Ecrã de pesquisa por ISBN que preenche o livro, avisa de duplicados e não apaga o que ela escreveu
- [x] Leitor de código de barras com a câmara, com o ISBN escrito à mão como alternativa
- [x] Procurar um livro pelo nome, e enviá-lo logo para a lista de desejos

**Feito quando:** adicionas 20 livros dela por ISBN ou câmara e quase todos ficam com título, autor e capa.

## 9. Importar e cópia de segurança

- [x] Exportar tudo para JSON e CSV, e restaurar a partir de JSON
- [x] Importar o CSV dela, com pré-visualização dos erros e deteção de duplicados
- [x] Capas para os livros importados, a partir do título e autor

**Feito quando:** os livros dela estão na app, o total bate com a folha e o restauro funciona.

## 10. Wishlist partilhada

- [x] Link com um id aleatório, que ela pode criar e deixar de partilhar
- [x] Página só de leitura, em tempo real, que abre sem conta
- [x] Regras e testes: quem tem o link vê, ninguém lista, só a dona escreve

**Feito quando:** uma amiga abre o link sem conta e vê as alterações em tempo real.

## 11. Leitura

- [x] Datas, avaliação, opinião, página atual e notas
- [x] Releituras e séries (a série é uma coisa própria, com o total, um filtro e os volumes que faltam; o número do volume aparece em baixo na lombada)
- [x] Página de estatísticas: os livros e as páginas que leu este ano, top 5 autores, livro favorito e géneros

**Feito quando:** os números batem com uma contagem à mão de uma amostra.

## 12. PWA que funciona offline

- [x] Manifesto, ícones e instalação no ecrã principal
- [x] Service worker que deixa a app abrir sem internet e avisa quando há versão nova

**Feito quando:** a app instalada abre e funciona offline no telemóvel dela e no teu.

## 13. Qualidade e segurança

- [x] Testes de ponta a ponta com o Playwright contra os emuladores (uma entrada a sério, juntar, editar e apagar livros, a lista, as estatísticas, a lista de desejos partilhada, edições sem internet, acessibilidade com o axe; correm no CI)
- [x] Revisão de segurança das regras e do build: cada regra explicada e testada em `docs/SECURITY.md`, uma verificação de que nenhum segredo do servidor chega ao navegador, cabeçalhos de segurança
- [x] Chaves de API: a da Books só funciona para a Books API e vive no servidor; a do Firebase no navegador é pública por natureza e não se restringe por site (isso partiu a entrada): as regras e o App Check protegem os dados (ver `docs/SECURITY.md`)
- [x] App Check no código (reCAPTCHA v3, desligado até haver `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`)
- [x] Acessibilidade e tratamento de erros: páginas para erros e para páginas que não existem (nunca um ecrã em branco), um `main` e um `h1` em cada página, e a estante 3D a cair para uma lista quando não se consegue desenhar

**Feito quando:** o CI está verde e sabes explicar cada regra do `firestore.rules`.

## 14. Acabamento da experiência

- [x] Redesenho a partir dos esboços dela: o ecrã inteiro é a estante 3D, com os botões nos cantos (um menu para escolher o que ver, a conta, as folhas, um botão grande de "adicionar"), três páginas (estante, lista, estatísticas) e só os campos que ela guarda (título, autor, coleção, tipo, editora, páginas, avaliação, estado, notas; o ISBN fica escondido)
- [x] Telemóvel primeiro: folhas e botão grande de "adicionar" nos cantos, uma lista com capas
- [x] PC: atalhos de teclado
- [x] Estados vazios, de carregamento e de erro bem acabados, animações discretas

**Feito quando:** ela diz que é agradável de usar.

## 15. Lançamento e uso real

- [ ] Instalar no telemóvel dela e deixá-la usar uma ou duas semanas
- [x] O primeiro feedback dela: "autor" em vez de "autores", editora e páginas no formulário, datas de leitura só com o ano ou com o mês e o ano, os livros e as páginas deste ano em vez do calendário e do ano em que mais leu, "Romance hot" à parte do romance normal, os tipos dela (criar, mudar o nome, tirar e voltar a pôr), o botão de voltar fecha o que está aberto em vez de sair da app, e animações mais fluidas (folhas, menus e páginas medidos a 60 fps; a estante 3D deixa de desenhar por trás de uma folha e desenha menos píxeis num aparelho lento)
- [ ] Corrigir os 3 maiores problemas
- [ ] Domínio próprio (se quiseres) e uma nota de privacidade
- [ ] README com capturas de ecrã

**Feito quando:** ela deixa de precisar do Excel.

## Mais tarde, só se ela pedir

- Objetivos e lembretes de leitura
- Recomendações e listas de leitura
- Partilhar um livro terminado ou uma opinião
