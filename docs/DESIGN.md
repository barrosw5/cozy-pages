# Design

## Ideia principal

A biblioteca é um **quarto aconchegante em 3D** (Three.js): prateleiras de madeira abertas, presas a uma parede, com os livros de pé lado a lado e alguns encostados uns aos outros, como no desenho de referência. Ao passar o rato (ou com o foco do teclado) o livro avança um pouco, sem sair do sítio. Ao escolhê-lo, a câmara e a estante ficam onde estão: é o livro que vem devagar na nossa direção, roda para mostrar a capa à esquerda, e à direita (em baixo no telemóvel) aparece em fade o cartão com título, autor e notas (sem a capa, que já está no livro). Clicar na parede, ou em "Fechar", volta tudo ao sítio. A grelha de cartões e o carrossel horizontal são vistas alternativas da mesma biblioteca.

Ao abrir, a página aparece toda (barra de topo, pesquisa, filtros) e só a **zona do 3D** mostra o ecrã de loading ("a abrir a tua biblioteca"), que desaparece em fade quando a cena já foi desenhada algumas vezes (shaders compilados, texturas enviadas). Nesse momento os livros entram na estante, um a seguir ao outro, vindos da frente e de cima. Não há ecrã de loading a tapar a página inteira, nem ao recarregar (por exemplo, ao mudar de idioma).

## Dia e noite

Não há seletor de tema. O site segue o **relógio de quem o abre**: o sol nasce à esquerda às 06:00, está no ponto mais alto às 12:00 e põe-se à direita às 18:00; a lua faz o mesmo caminho de noite e, quando o sol desce, acende-se um candeeiro quente. A luz muda de posição, de cor e de força, e as sombras na parede mexem-se com ela.

- As cores da página (`background`, `surface`, `border`) misturam-se de papel creme a madeira escura com `--tone` (nunca no cinzento do meio: no máximo 0,1 de noite e no mínimo 0,85 de dia). O texto (`foreground`, `muted`, `accent`...) troca uma só vez, com `--ink`, ao mesmo tempo que as superfícies, por isso o contraste fica sempre dentro do pedido. A parede 3D é que mostra a transição suave do pôr do sol.
- `src/lib/sky.ts` calcula tudo isto a partir da hora. Um script no `<head>` põe `--tone` e `--ink` antes do primeiro desenho (é o código da própria função, por isso não se afasta dela).
- No Storybook, a barra de ferramentas tem "Time of day" (day, dawn, dusk, night, auto). `dawn` e `dusk` ficam de cada lado do momento em que o texto troca (06:20 e 17:35), para o teste de contraste cobrir os dois lados. O valor por omissão é `day`, para os testes serem estáveis.

## Princípios

- Feita para uma pessoa, a usar numa livraria: leitura rápida, alvos de toque grandes, uma mão.
- Mobile first. Os ecrãs maiores acrescentam-se com breakpoints (`md:`, `lg:`).
- Tema claro e escuro, sempre com as cores do tema.

## Tokens

Vivem em `src/app/globals.css` e usam-se pelas classes do Tailwind, nunca com valores soltos.

Cada cor tem um valor de dia e um de noite, misturados com `color-mix()` segundo `--tone` e `--ink` (ver "Dia e noite").

| Token               | Dia (papel) | Noite (madeira) |
| ------------------- | ----------- | --------------- |
| `background`        | `#f6f0e4`   | `#17120d`       |
| `surface`           | `#fbf8f1`   | `#221a13`       |
| `foreground`        | `#1f1a14`   | `#efe6d4`       |
| `muted`             | `#6b5f50`   | `#b3a58f`       |
| `border`            | `#d9cdb8`   | `#3b2f23`       |
| `accent`            | `#2d5a3d`   | `#86b896`       |
| `accent-foreground` | `#fbf8f1`   | `#17120d`       |
| `danger`            | `#b42318`   | `#f97066`       |

As lombadas são objetos físicos e têm as mesmas cores nos dois temas: `spine-forest`, `spine-wood`, `spine-ink`, `spine-beige` e `spine-cream`, com `spine-on-dark` e `spine-on-light` para o texto por cima. A cor, a espessura (pelas páginas) e a altura de cada livro saem do título e dos autores (`src/lib/spine.ts`), por isso um livro tem sempre o mesmo aspeto.

### Tipografia

- `font-serif` (Lora): títulos, autores, notas e o texto do corpo.
- `font-sans` (Geist): texto pequeno de interface.
- Escala: a do Tailwind (`text-sm`, `text-base`, `text-xl`, `text-2xl`...). Nada de tamanhos soltos.

### Espaçamentos

Escala do Tailwind (`p-4`, `gap-6`...). Alvos de toque com pelo menos `min-h-11`.

### Cantos

`rounded-spine` (quase reto, para lombadas e prateleiras) e `rounded-card` (cartões, botões e capas).

### Movimento

Um só ritmo: `ease-open` e `duration-(--duration-open)` (300 ms). Usa-se para a lombada subir e para o livro abrir. Com `prefers-reduced-motion`, a duração passa a 1 ms e todas as animações e transições da interface ficam desligadas (nunca em ciclo).

**Animações da interface** (guiadas pela página Motion da Apple: com propósito, breves e precisas, sem animar o que se faz muitas vezes, e que se deixam cancelar). Dois tempos: `--duration-quick` (160 ms, para responder a um gesto) e `--duration-enter` (260 ms, para algo que chega), com a mesma `ease-open`.

- **Carregar:** um botão ou ligação com `min-h-11` encolhe para 0,97 enquanto se carrega e volta logo ao largar (`scale`, não mexe no layout).
- **Menus (dropdown):** descem 4 px e crescem de 0,97 a 1 em 160 ms, a partir do canto do botão.
- **Diálogo do livro:** cresce de 0,97 a 1 com fade e o fundo desvanece-se (`dialog::backdrop`).
- **Avisos** (versão nova, sem ligação, erro de gravação): sobem 8 px com fade ao aparecer.
- **Páginas:** cada `main` assenta uma vez ao abrir (fade e 8 px). **Cartões da grelha:** os primeiros 8 chegam com 35 ms de intervalo e os outros de uma vez.
- **Estatísticas:** as barras crescem desde a base ou desde a esquerda em 600 ms, que é o que mostra a grandeza. **Estados** (chips): um pequeno "assentar" de 0,94 a 1 ao escolher.
- As entradas usam `backwards` (não forçam o estado final), por isso arrastar ou passar o rato continuam a mexer no elemento depois de ele chegar. Nas stories e nos testes a animação está desligada (o navegador de teste corre com "reduzir movimento"), para os testes de contraste nunca apanharem um elemento a meio do fade.

## Estante 3D

- **A espessura segue as páginas.** Um livro de 1000 páginas tem cerca de 3 vezes a espessura de um de 100 (`bookThickness`, com limites). O número de páginas é um campo que se pode pôr à mão. Sem ele, a espessura sai do título. As prateleiras enchem-se pela espessura real dos livros.
- Cada livro é uma caixa de verdade: duas capas, uma lombada e um bloco de páginas. De pé mostra a lombada, com o título de lado a ler para baixo, como numa lombada real. Quando a prateleira não está cheia, o último livro encosta-se ao anterior.
- **A cor da lombada vem da capa.** O livro guarda `coverUrl` (a imagem) e `spineColor` (a cor dominante, tirada uma vez por `spineColorFromImage`), por isso a lombada fica certa mesmo sem internet. Sem capa, a lombada usa uma cor da paleta (`spine-*`) escolhida pelo título, e a capa é lisa: cor, título e autor, sem enfeites.
- **Capa escolhida no aparelho:** além do endereço (`coverUrl`), um livro pode ter `coverImage`: uma imagem do aparelho (ou tirada com a câmara no telemóvel), reduzida para no máximo 600 px de altura e guardada como JPEG dentro do próprio livro (até 200 000 caracteres, validado pelas regras). Não precisa de outro serviço, funciona sem internet, é lida diretamente para a cor da lombada e para a textura 3D (sem CORS), e tem prioridade sobre o endereço.
- Limite do navegador: só se lêem os píxeis de imagens do mesmo domínio ou com CORS. As capas da Google Books não têm CORS, por isso nesse caso a cor tem de ser tirada no servidor (passo 8).
- A parede, a madeira e os livros são materiais com cor fixa (tokens `wall`, `wood`, `spine-*`): é a luz que os muda.
- A cena só desenha quando algo muda (`frameloop="demand"`), respeita `prefers-reduced-motion` (os livros vão para o sítio sem animar) e é invisível para leitores de ecrã: cada livro tem um botão real escondido, por isso o teclado funciona igual.
- Movimento: a abertura é lenta e fluida: primeiro o livro vem para a frente, depois atravessa para o seu lugar e roda; o cartão entra em fade um pouco depois. A vista inclina-se um pouco com o rato e o ecrã de loading desaparece com um fade.

## Carrossel, pesquisa e filtros

- **Carrossel:** fica no meio do ecrã. A roda do rato, as setas do teclado e o deslizar do dedo no telemóvel (para os lados, com `touch-action: pan-y` para o scroll vertical da página continuar a funcionar; não com um livro aberto) andam um livro de cada vez, com animação suave, e pára sempre com um livro ao centro (maior e a cores; os outros mais pequenos e menos saturados, sem perder contraste).
- **Pesquisa e filtros:** todas as vistas (estante, grelha e carrossel) têm a mesma barra de pesquisa e os mesmos filtros por estado e por género. A pesquisa ignora maiúsculas e acentos, procura no título, nos autores, nos géneros e na editora, e exige todas as palavras escritas. Os filtros mantêm-se ao mudar de vista. Sem resultados, aparece uma mensagem em vez de um ecrã vazio.
- **Géneros:** cada livro tem uma lista opcional `genres` (até 10, com as regras do Firestore a validar o tamanho).
- **Mudar de vista:** a estante 3D, depois de aparecer uma vez, fica escondida em vez de ser destruída, por isso voltar a ela é instantâneo.

## Barra de topo e lista de desejos

- **Duas filas, cada uma com um só trabalho.** A de cima é a da app: o nome (que leva à página do produto, `/?home`, que não manda quem tem sessão de volta para a biblioteca; lá, o botão "A minha biblioteca" volta) à esquerda e, à direita, "Importar e cópia de segurança", o seletor de idioma e "Sair" (com o ícone de sair), que fica sempre no canto superior direito. A de baixo é a do que se vê: pesquisa, filtros e ordenação, depois "Adicionar um livro" (o botão principal, cheio, à direita dos filtros) e o seletor de vista (estante, grelha, carrossel). No telemóvel, "Adicionar", "Importar" e "Sair" mostram só o ícone (o nome fica para os leitores de ecrã) para tudo caber em 360 px; na demonstração só há "Entrar" e o seletor de idioma. Sem botões (a página inicial) não há fila de cima.
- **Seletor de idioma:** um interruptor "PT | EN" em que o realce desliza para o idioma da página (com a animação do resto da app, parada com `prefers-reduced-motion`). É uma só ligação, chamada pelo idioma para onde vai ("English", "Português"), e mantém a página onde está. Está sempre à esquerda de "Sair" ou, nas outras páginas, no canto superior direito.
- **A lista de desejos é uma prateleira à parte.** Os livros com o estado "lista de desejos" não aparecem na estante, na grelha nem no carrossel: só aparecem quando o filtro de estado inclui "Lista de desejos" (`shelfBooks`, em `src/lib/filterBooks.ts`). Não contam para a ordem da biblioteca ao arrastar (`positionForShelfMove`). Uma biblioteca que só tem livros desejados diz onde eles estão em vez de parecer vazia, e um livro que passa para a lista de desejos a partir do cartão avisa para onde foi, em vez de desaparecer.

## Importar e cópia de segurança

- **Onde:** `/library/backup` (fora dos motores de busca, como a biblioteca), com o botão na barra de topo.
- **Exportar:** o JSON guarda tudo (também as capas escolhidas no aparelho, a cor da lombada, a ordem dela e a data em que cada livro foi juntado) com um `format` e uma `version`, e serve para restaurar; o CSV abre no Excel (UTF-8 com BOM, sem imagens, e com um apóstrofo antes de texto que começa por `=`, `+`, `-` ou `@` para o Excel não o correr como fórmula). Os livros de demonstração nunca se exportam.
- **Importar:** aceita o CSV do Excel em português (separador `;`, acentos em Windows-1252) e o de outros programas (`,`). As colunas são reconhecidas pelo cabeçalho em português e inglês e podem ser corrigidas à mão. Só o título é obrigatório: uma célula ilegível (um ISBN que o Excel estragou para `9.78E+12`, uma avaliação de 9, um género fora da lista) fica de fora com um aviso e o livro entra na mesma; uma linha sem título é um erro. Vários autores separam-se por `;`, `|` ou `&` (uma vírgula fica dentro do nome: "Harari, Yuval").
- **Pré-visualização antes de guardar:** linhas lidas, prontas, repetidas e com erros, com o número da linha da folha (a primeira é a 2). Os repetidos (mesmo ISBN, ou mesmo título e primeiro autor, na biblioteca ou numa linha anterior) ficam de fora, a não ser que se peça para os juntar. Restaurar um JSON usa a mesma pré-visualização e valida cada livro como se tivesse sido escrito à mão; o que não passa fica de fora e é dito.
- **Ordem:** os livros importados ficam no fim da biblioteca, pela ordem do ficheiro (ou pela ordem que o JSON guardava). São escritos em lotes (400 livros ou 2 milhões de caracteres), validados todos antes do primeiro.
- **Capas:** depois de importar uma folha, procura-se a capa de cada livro sem capa, devagar, pelo título e autor (`/api/books/search`). Só entra uma correspondência certa, e a lombada ganha a cor dessa capa. Para sozinha se ficar sem internet, e pode ser parada. As sinopses não se importam (ver `docs/API.md`).

## Lista de desejos partilhada

- **Como se usa:** com o filtro de estado em "Lista de desejos", aparece "Partilhar a lista de desejos" (`/library/share`). Cria-se um link, copia-se e envia-se; quem o abre (`/w/<id>`) vê a lista sem conta, em tempo real, só para ler (cartões sem botões). Deixar de partilhar fecha o link de imediato; partilhar outra vez dá um link novo.
- **O que se vê:** só factos (título, autores, ISBN, editora, ano, páginas, géneros, endereço da capa e cor da lombada). Nunca notas, avaliação, sinopse, nem a imagem que ela escolheu no aparelho (é grande, e o endereço da capa chega). Os livros que já tem também não aparecem.
- **Como funciona:** o segredo é o id do link (22 caracteres, 128 bits aleatórios do `crypto`). `shares/{id}` guarda só `{ ownerUid, createdAt }`; as cópias públicas dos livros ficam em `users/{uid}/shares/{id}/books/{bookId}`, debaixo da dona, por isso as escritas dela não precisam de `get()` nas regras (o Firestore limita-os a 20 por lote). Qualquer pessoa lê uma partilha e as cópias dela _enquanto a partilha existe e é dessa dona_; ninguém lista as partilhas (só a dona procura as suas); só a dona escreve; uma partilha nunca muda de dona.
- **Manter as cópias certas** (`useWishlistSync`, dentro de `useLibraryBooks`, por isso corre em todas as páginas com sessão): ouve as cópias que existem de verdade e escreve só a diferença para o que a lista de desejos devia mostrar (`diffCopies`). Assim todos os caminhos (cartão, formulário, importação, apagar, edições feitas sem internet) ficam cobertos e dois separadores ou aparelhos concordam em vez de lutarem. Os livros de demonstração nunca se partilham.
- **Regras para publicar:** o `firestore.rules` muda neste passo e o CI não o publica: é preciso `firebase deploy --only firestore:rules`, senão a partilha não funciona em produção.

## Leitura, séries e estatísticas

- **O que se regista de uma leitura:** no formulário, em "A tua leitura": quando começou e quando acabou (datas), a página em que vai e a opinião; a avaliação e as notas já existiam. As datas são texto `YYYY-MM-DD` (validado nas regras e no zod) e escrevem-se com `Intl` em UTC, por isso nunca andam um dia para trás ou para a frente com o fuso horário. Acabar antes de começar é erro. Passar um livro para "A ler" no cartão preenche o início com hoje, e para "Lido" preenche o fim com hoje, mas só se estiverem vazios: o que ela escreveu nunca é substituído. No cartão do livro aparecem o progresso ("Página 120 de 300", com barra), as datas e a opinião.
- **Reler:** "Ler outra vez" (na página do livro, só num livro lido) guarda a leitura atual (datas, avaliação e opinião) em `previousReadings` (a mais antiga primeiro, até 50) e começa uma nova hoje, com o estado "A ler". As notas ficam, porque são sobre o livro. As regras do Firestore só verificam que `previousReadings` é uma lista de até 50; cada leitura é validada pelo zod (as regras não vão dentro de listas).
- **Séries** (`src/lib/series.ts`): uma série é uma coisa própria (`users/{uid}/series/{id}`: nome e, se ela souber, o total de volumes), e o livro aponta para ela (`seriesId`) com o número do volume (`volume`, de 1 a 999). O id da série vem do nome (sem acentos nem maiúsculas), por isso o mesmo nome é sempre a mesma série: dois separadores, uma importação e o que ela escreve nunca fazem "Haikyuu!!" duas vezes. No formulário do livro, "Série" é uma lista das que ela tem, com "Criar uma série nova…" (nome e total) ali mesmo; ao escolher uma série diz quantos volumes tem e quais faltam, e oferece o número do primeiro que falta (sem substituir um número que ela já escreveu). Na biblioteca há um filtro "Série"; com uma escolhida aparece "Haikyuu!! — tens 12 de 45 volumes. Faltam: 13–45." e "Editar série" (mudar o nome ou o total, ou apagá-la: os livros ficam com o volume e saem da série). Os volumes na lista de desejos não contam como tidos. Sem total, só se mostram as falhas entre o primeiro e o último volume que tem.
- **Livros com a série só em texto** (de antes das séries, ou de uma importação ou restauro): o campo `series` (texto) é ligado a uma série pela própria app, uma vez e em qualquer página (`planSeriesMigration`); o texto passa a `seriesId` e o campo antigo é removido. A cópia de segurança e o CSV levam a série pelo nome (o JSON também os totais), e ao restaurar as séries criam-se primeiro, com o total.
- **O número do volume** aparece em baixo na lombada, direito (na estante 3D, dentro do anel da marca da editora nas brochuras e entre o título e as faixas douradas nas capas duras; na lombada em HTML e na pré-visualização do formulário também).
- **Cópia de segurança e CSV:** o JSON leva tudo (incluindo as leituras anteriores e a data em que cada livro foi juntado); o CSV leva série, número, datas, página e opinião, mas não as leituras anteriores. A importação reconhece datas `2026-02-10`, `10/02/2026`, `10-02-2026` e `10.02.2026` (dia primeiro, como em Portugal) e avisa das que não são datas.
- **Estatísticas** (`/library/stats`, `src/lib/stats.ts`, uma barra de topo com o ícone de barras). As regras de contagem, escritas para a conta bater com a de quem conta à mão:
  - Uma leitura conta quando tem data de fim. A leitura atual de um livro só conta com o estado "Lido"; as leituras anteriores contam sempre.
  - Conta no ano da data de fim. Reler conta outra vez (outro livro lido nesse ano). Lista de desejos, "Tenho" e "A ler" não contam.
  - Páginas: a soma das páginas dos livros acabados nesse ano; os que não têm número de páginas ficam de fora e o cartão diz quantos.
  - A avaliação média é a média das leituras avaliadas do ano, com uma casa decimal. Por género, um livro com dois géneros conta nos dois.
  - Os livros lidos sem data de fim não têm ano: não entram, mas a página diz quantos são, para ela poder acertar a conta.
  - Os livros de demonstração não contam.
  - O desenho segue o `dataviz`: uma só série, por isso um só tom (o do tema, `accent`), números escritos em cada barra (nada de legenda nem de adivinhar), barras finas com o fim arredondado, listas semânticas para os leitores de ecrã.

## Interface: botões, avisos, datas e partilha

- **Três aspetos de botão** (`src/components/ui/buttonStyles.ts`): cheio (a ação mais provável da vista), com contorno (as outras) e discreto (voltar, cancelar, limpar). Um botão discreto nunca é só texto sublinhado: tem uma área própria que aparece ao passar o rato e um estado de premido. O texto sublinhado fica só para ligações dentro de frases.
- **Voltar** (`BackLink`): uma seta `<` e uma palavra simples, numa área de botão (`toolbars.md › Use the standard Back and Close buttons`).
- **Avisos breves** (`Toast`, `src/lib/toast.ts`): ao guardar, uma mensagem curta com um visto no fundo do ecrã ("Guardado", "Livro adicionado"; sem ligação diz que ficou no aparelho e vai quando houver ligação). Sai sozinha em 2,6 s, não precisa de toque e é lida em voz baixa pelos leitores de ecrã (`feedback.md › confirm that a significant action or task has completed`). Uma falha é o contrário: fica até ser lida, diz o que fazer e tem botão (`WriteErrorNotice`).
- **Datas** (`DateField`): três escolhas sempre pela ordem dia, mês, ano, seja qual for o formato do telemóvel; um dia que o mês não tem não se oferece e, ao mudar de mês, o dia passa ao último do mês. Uma data a meio fica visível e é recusada ao guardar.
- **Partilhar a lista de desejos:** um botão com um avião de papel ao lado dos filtros (só com o filtro "Lista de desejos") abre um modal (`Modal`) com o link, "Copiar" e "Deixar de partilhar". Já não há página própria.
- **Voltar ao que estava:** a vista (estante, carrossel, grelha), a ordenação e os filtros de estado e género guardam-se no aparelho e voltam depois de recarregar ou mudar de idioma (as palavras da pesquisa não).
- **Duplicados:** dois livros com o mesmo título e autor não são o mesmo se forem volumes diferentes de uma série ou tiverem ISBN diferente (outra edição). Só o mesmo ISBN, ou o mesmo título e autor sem nada que os distinga, avisa.

## Instalar e usar sem internet (PWA)

- **Instalar:** o manifesto (`/manifest.webmanifest`) e os ícones (`public/icons/`: 192, 512, "maskable" 512 e o do iPhone) fazem a app instalável no ecrã inicial, a abrir em `/library`, sem barras do navegador. Os ícones são os quatro livros do logótipo, feitos uma vez a partir de um SVG (não são gerados a cada pedido). No iPhone instala-se por "Adicionar ao ecrã principal" (as `meta` do Safari estão no layout).
- **O que o service worker guarda** (`src/lib/serviceWorker.ts`, servido em `/sw.js`): as páginas da app em cada idioma e o código delas (`/_next/static`), os tipos de letra, ícones e texturas, e as capas dos sites de livros (até 300, mostra a guardada enquanto vai buscar a nova). As páginas leem-se da rede primeiro (esperam 4 s, para uma má ligação não deixar a app presa) e do aparelho quando não há ligação; o código lê-se do aparelho primeiro, porque o nome dele muda com o conteúdo. Nunca toca em `/api`, no auxiliar de sessão (`/__`) nem na base de dados (outro site: o Firestore guarda a sua própria cópia dos livros no aparelho).
- **A página de um livro** (`/books/<id>`) é a mesma página para qualquer livro: lê o id do endereço do navegador (`useBookId`) e não do que o Next envia com a página. Offline, um livro cuja página nunca foi aberta recebe a página guardada para "qualquer livro" e abre na mesma.
- **Versão nova:** o ficheiro `/sw.js` muda a cada deploy. A versão nova instala-se e **espera**: a app diz "há uma nova versão" com "Atualizar" e "Mais tarde"; só ao atualizar é que ela assume o controlo e a página volta a abrir uma vez, por isso uma página nunca é trocada debaixo das mãos dela. Uma página deixada aberta pergunta por versões novas de hora a hora e quando volta ao primeiro plano. Em desenvolvimento o service worker não se regista (esconderia as alterações).
- **Sem ligação:** um aviso no canto diz que se pode continuar, que o que mudar fica no aparelho e vai quando a ligação voltar (os livros por sincronizar já tinham a sua marca). Nunca se depende do que o navegador diz sobre estar online: é só informação.
- **Conflito de edição** (dois aparelhos a mexer no mesmo livro sem ligação), testado no emulador: cada edição muda só os seus campos, por isso campos diferentes ficam os dois; no mesmo campo ganha a escrita que chega por último ao servidor; um livro apagado num aparelho não ressuscita pela edição do outro (a edição é recusada).
- **O que não se guarda de início:** as páginas dos livros guardam-se por serem a mesma página, mas o código só entra no aparelho depois de ter sido usado ou de estar numa página guardada: a primeira abertura da estante 3D precisa de ter sido feita uma vez com internet.

## Realismo (3D)

- **Prateleiras flutuantes de nogueira:** tábuas grossas com cantos arredondados e veio de madeira real (fotografia CC0 da ambientCG, em `public/textures/`, com a licença ao lado), sem apoios à vista. A luz da janela, os reflexos do quarto (`RoomEnvironment`) e as sombras suaves mudam com a hora do dia.
- **Livros de verdade:** cerca de quatro em cada cinco são brochuras (capa fina e mole, lombada de papel impresso com o título inteiro, o autor e a marca da editora, vincos e desgaste) e os outros são de capa dura (tábuas que ultrapassam as páginas, tecido fotografado, letras douradas). O formato sai do livro (`bindingOf`); quando houver edição, será o utilizador a escolher a capa/edição.
- **Pormenores:** lombada ligeiramente arqueada, páginas com bordas de papel, livros mais finos e afastados, pequenas diferenças de altura e inclinação, e uma sombra de contacto na tábua.
- **A capa tem a proporção da imagem:** o livro fica tão largo como a imagem pede (entre 0,55 e 0,85 da altura), sem esticar nem cortar. Uma imagem mais larga ou mais estreita do que esses limites é cortada ao centro, nunca esticada. Sem imagem, a capa lisa mantém a proporção de sempre.
- **Abrir um livro no telemóvel:** o livro fica à mesma altura e no mesmo sítio e **vem na direção de quem vê**, um pouco maior (25%) e à frente da prateleira, com a capa virada para nós; o cartão fica por baixo. Em ecrãs largos continua a ir para a esquerda, deixando a direita para o cartão.
- **Uma só cena para a estante e o carrossel (Cover Flow):** os livros deslizam de uma disposição para a outra. A grelha continua em 2D (muitos livros, ecrãs fracos) com o efeito magnético ao passar o rato.
- **Pesquisar e filtrar:** os livros que não correspondem levantam-se e desaparecem, e os restantes deslizam para os lugares novos; na grelha usam-se as View Transitions do navegador.

## Página inicial (pública)

- **Ideia:** a própria app é a imagem da página. O herói é a biblioteca verdadeira dentro de uma janela (`Library` em modo `embedded`, a mesma do "Experimentar"): pesquisa, filtros, as três vistas, cartão do livro e arrastar, com livros reais de vários idiomas e as capas verdadeiras (mostradas a partir da Open Library, nunca copiadas; a cor da lombada foi tirada de cada capa uma vez). Sem WebGL, as lombadas aparecem em HTML (`SpineRow`).
- **Idioma:** o seletor de idioma PT | EN (`LanguageToggle`) está sempre no canto superior direito (página inicial, biblioteca, demonstração, login e páginas dos livros) e mantém a página onde está. As sinopses e os géneros da demonstração seguem o idioma da página.
- **Assinatura:** as duas linhas douradas finas, como as faixas de folha de ouro de uma lombada (`foil-rule`), separam as secções. O logótipo são quatro livros numa prateleira, um deles inclinado, e o nome em Lora.
- **Funcionalidades com exemplos vivos, não ilustrações:** cada uma mostra uma peça real da app (a pesquisa verdadeira, os cartões arrastáveis, o cartão do livro, a cena). A secção "A sala" muda de verdade a hora de toda a página (`useSkyPreview`) e a luz da estante 3D; sair da página volta à hora real.
- **Ritmo:** secções alternadas (texto à esquerda, depois à direita) com exemplos de tamanhos diferentes. Texto de leitura em Lora; texto pequeno de interface em Geist.
- **Cores:** só tokens. A página acompanha o relógio como a app (creme de dia, madeira escura à noite). A lombada com texto claro ou escuro escolhe o que tem maior contraste (`readableTextOn`).
- **Cursor:** tudo o que se carrega mostra a mãozinha (regra global em `globals.css`) e o que está desativado mostra o cursor de "não permitido".
- **"Experimentar":** `/try` abre a biblioteca verdadeira com livros de exemplo, sem conta; o que se muda não fica guardado.
- **Rotas:** `/` é a página pública (quem já tem sessão vai para `/library`, **antes** de a página ser enviada: um cookie `cozypages-in` diz ao servidor que há sessão neste aparelho e o `proxy.ts` redireciona; a biblioteca continua a verificar a sessão a sério. Com `?home`, o logótipo da biblioteca, fica-se na página); a biblioteca e as páginas dos livros ficam fora dos motores de busca (`noindex`).

## Estados e coleções

- **Estados** (as chaves guardadas não mudam): `wishlist` é "Lista de desejos", `owned` é "TBR" (tenho e ainda não li), `reading` é "A ler" e `read` é "Lido". "Todos os que tenho" são os livros que não estão na lista de desejos.
- **Coleção** é o nome que a pessoa vê para o que o código chama de série (`series`, `seriesId` e `volume` não mudam, por isso nada se migra). O número do volume mantém-se.
- **Estrelas escolhidas:** amarelo-ouro do token `star` (escuro de dia, claro de noite, com contraste verificado nos dois).
- **Géneros:** a lista inclui Distopia; "Suspense" é o nome em português de `thriller`.

## Formulário do livro (adicionar e editar)

- **Menos campos:** o formulário mostra título, autores, coleção e número, género, avaliação, estado e notas (e, num livro lido, as datas de início e de fim). A sinopse, as páginas, a editora, o ano, a página atual e a opinião saem do ecrã mas continuam guardados e na cópia de segurança, e o formulário nunca os apaga ao guardar. O ISBN também fica escondido depois de guardar: serve para procurar e identificar o livro.

- **Ao adicionar:** o formulário começa sempre vazio (a app guarda as páginas já visitadas, por isso o formulário é deitado fora quando se sai da página) e, ao guardar, volta-se à estante, não à página do livro.

- **Ideia:** o livro aparece enquanto o preenches. À esquerda, a capa e a lombada lado a lado, em cima de uma tábua, como vão ficar na estante: o título e o autor entram na capa e na lombada, as páginas engrossam a lombada e a cor da lombada vem da capa (`BookPreview`, `Spine`). No telemóvel a pré-visualização vem primeiro.
- **Procurar o livro (só ao adicionar):** um interruptor "Pelo nome | Pelo ISBN ou código de barras" (`BookFinder`), com o nome primeiro. Pelo nome, escreve-se o título (e o autor) e envia-se o formulário (nunca a cada tecla, por causa dos limites dos serviços); aparece uma lista com capa, título, autores e ano, e cada livro tem "Escolher" (o livro escolhido **substitui** tudo o que estava no formulário; já pelo ISBN ou câmara o que escreveste nunca é substituído) e "Para a lista de desejos" (junta-o logo como desejado, sem o possuir, e avisa se já o tinha).
- **Ordem:** procurar (ver acima), depois "O livro" (título, autores, ano, páginas, editora, ISBN, géneros) e "Na tua estante" (estado, avaliação, sinopse, notas). Os campos curtos ficam lado a lado; cada grupo tem um título e um traço fino.
- **Escolhas em vez de listas:** o estado são quatro botões (os mesmos do cartão do livro: `StatusChips`) e a avaliação são cinco estrelas que se carregam (`RatingInput`), ambos grupos de rádio acessíveis pelo teclado.
- **Capa:** o botão "Escolher uma imagem" fica logo abaixo da pré-visualização; o endereço de uma imagem fica escondido atrás de "Usar o endereço de uma imagem", e abre sozinho quando já há um endereço.
- **Guardar sempre à mão:** a barra com "Guardar" e "Cancelar" fica colada ao fundo do ecrã, por isso não é preciso descer o formulário todo. Se houver campos errados, diz que estão assinalados.
- **Campos:** fundo de superfície (destacam-se da página), texto de 16 px (o teclado do telemóvel não faz zoom), teclado numérico em ano, páginas e ISBN.

## Géneros

- **Lista fechada:** os géneros de um livro vêm de uma lista fixa (`src/lib/genres.ts`, 31 géneros: romance, ficção, clássico, fantasia, poesia, história…), escolhidos num menu em que se podem marcar vários (até 10), nunca escritos à mão, para o mesmo género não aparecer de duas formas. O nome em cada idioma está nas mensagens (`Genres.<chave>`) e o livro guarda só a chave.
- **Procura por ISBN:** as categorias que a Google Books devolve ("Fiction / Romance / General") são traduzidas para os géneros da lista (`genresFor`, no máximo 3); o que não corresponde a nenhum fica de fora.
- **Livros antigos:** um livro guardado com texto livre ("Romance", "Clássico") continua a abrir. Ao editá-lo, o texto passa para o género da lista que significa (Romance → Romance, Clássico → Clássico); o que não corresponde a nenhum deixa de aparecer.
- **Filtros e pesquisa:** o filtro por género e a pesquisa usam o nome no idioma da página.
