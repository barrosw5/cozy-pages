# Design

## Ideia principal

A biblioteca é um **quarto aconchegante em 3D** (Three.js) e **o ecrã inteiro é esse quarto**: prateleiras de madeira abertas, presas a uma parede, com os livros de pé lado a lado e alguns encostados uns aos outros. Os botões da app não têm barra: ficam por cima, **nos quatro cantos** (ver "Ecrã inteiro e páginas"), como nos esboços dela. Ao passar o rato (ou com o foco do teclado) o livro avança um pouco, sem sair do sítio. Ao escolhê-lo, a câmara e a estante ficam onde estão: é o livro que vem devagar na nossa direção, roda para mostrar a capa, e aparece em fade um cartão curto (título, autor, coleção, tipo, avaliação, estado, datas e notas, sem a capa, que já está no livro): à direita num ecrã largo, em baixo no telemóvel. Clicar na parede, ou em "Fechar", volta tudo ao sítio.

A biblioteca tem **três páginas**, como as folhas de um Excel: a **estante** (3D), a **lista** e as **estatísticas**. Já não há grelha de cartões nem carrossel.

Ao abrir, a página aparece toda (os botões dos cantos) e só a **zona do 3D** mostra o ecrã de loading ("a abrir a tua biblioteca"), que desaparece em fade quando a cena já foi desenhada algumas vezes (shaders compilados, texturas enviadas). Nesse momento os livros entram na estante, um a seguir ao outro, vindos da frente e de cima. Não há ecrã de loading a tapar a página inteira, nem ao recarregar (por exemplo, ao mudar de idioma).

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
- **Estados** (chips): um pequeno "assentar" de 0,94 a 1 ao escolher.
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

## Ecrã inteiro e páginas

- **Os quatro cantos** (nada tapa a estante entre eles):
  - **Em cima à esquerda:** um menu **sólido** (fundo opaco, para se ler sobre a estante) que escolhe o que ver. Na **estante**: "Todos os que tenho", "Lidos", "TBR" e "Lidos em <ano>" (um para cada ano em que acabou um livro). Na **lista**: "Todos os que tenho", "A ler", "TBR", "Lidos" e "Lista de desejos". Cada página lembra a sua escolha (`useSheetFilter`, `src/lib/sheetFilter.ts`).
  - **Em cima à direita:** a conta, um botão redondo com a inicial do nome. Abre um menu com o idioma, "Importar e cópia de segurança", a página inicial do Cozypages e "Sair". Na demonstração há "Entrar" e o idioma.
  - **Em baixo à esquerda:** as **folhas** (Estante, Lista, Estatísticas), como separadores de um Excel, **encostadas à borda de baixo da janela** (`SheetTabs`, `role="tablist"`, as setas mudam de folha). Só a folha escolhida está de pé; as outras ficam mais baixas, com a borda de cima à vista, e **sobem** quando o rato ou o teclado está nelas. No telemóvel só a folha escolhida mostra o nome.
  - **Em baixo à direita:** o botão redondo "+" que abre "Registar livro" (ver "Formulário do livro"). Com um livro aberto no telemóvel, as folhas e o "+" escondem-se para deixar o cartão respirar.
- **A estante enche o ecrã e roda com o dedo.** Aparecem cerca de **três prateleiras** de cada vez (`VISIBLE_SHELVES`, em `src/lib/shelfLayout.ts`); uma estante mais alta anda com a roda do rato, com o dedo a arrastar ou com a **barra do lado direito** ("para ir para baixo"), que é um `input range` vertical (as setas, Page Up/Down, Home e End também funcionam). A câmara desliza até lá (`cameraFrame`, `lookHeight`). A parede tem sempre pelo menos três prateleiras (`MIN_SHELVES`), por isso uma biblioteca pequena fica numa estante cheia de espaço. Num ecrã largo as prateleiras alargam-se à largura do ecrã.
- **Lista:** uma linha por livro, com o título e o autor à esquerda e a capa à direita; cabem três ou quatro no ecrã. Um livro **lido** mostra também a data em que começou e acabou e a avaliação (estrelas); mais nenhum tem. Uma linha abre o livro. Tem uma pesquisa (sem acentos nem maiúsculas, no título, autores, géneros e editora, todas as palavras) e, se ela tiver coleções, um filtro por coleção (com os volumes que faltam). Os livros lidos vêm do último para o primeiro.
- **Estatísticas:** ver "Leitura, coleções e estatísticas".
- **Voltar ao que estava:** a folha e a escolha do menu de cada página guardam-se no aparelho e voltam depois de recarregar ou mudar de idioma (as palavras da pesquisa não). Um valor guardado pela versão antiga ("carrossel" ou "grelha") abre a estante.
- **A estante 3D, depois de aparecer uma vez, fica escondida em vez de ser destruída**, por isso voltar a ela é instantâneo.
- **Ordem:** arrastar um livro (ou Alt e as setas) muda a ordem dela, só com "Todos os que tenho" escolhido, porque com um filtro a ordem inteira não se vê.

## Lista de desejos

- **A lista de desejos é uma folha à parte.** Os livros com o estado "lista de desejos" não aparecem na estante: só na página **Lista**, com "Lista de desejos" escolhido no menu (`shelfBooks`, em `src/lib/filterBooks.ts`). Não contam para a ordem da biblioteca ao arrastar (`positionForShelfMove`). Uma biblioteca que só tem livros desejados diz onde eles estão em vez de parecer vazia, e um livro que passa para a lista de desejos a partir do cartão avisa para onde foi, em vez de desaparecer.

## Importar e cópia de segurança

- **Onde:** `/library/backup` (fora dos motores de busca, como a biblioteca), no menu da conta.
- **Exportar:** o JSON guarda tudo (também as capas escolhidas no aparelho, a cor da lombada, a ordem dela e a data em que cada livro foi juntado) com um `format` e uma `version`, e serve para restaurar; o CSV abre no Excel (UTF-8 com BOM, sem imagens, e com um apóstrofo antes de texto que começa por `=`, `+`, `-` ou `@` para o Excel não o correr como fórmula). Os livros de demonstração nunca se exportam.
- **Folha com título por cima:** o cabeçalho procura-se nas 10 primeiras linhas (a primeira que tem o título e mais uma coluna conhecida), por isso uma folha que começa com "Livros lidos" funciona; a linha do aviso é a da própria folha. **Sem coluna de estado**, mas com a data em que cada livro foi acabado, os livros entram como "Lido". As datas podem ser só mês e ano (`julho/2026`, `jul 2026`, `07/2026`) ou só o ano (`2023`): o dia não se sabe, por isso usa-se o dia 1 do mês e, só com o ano, 1 de janeiro (o ano, e o mês quando existe, estão certos, que é o que as estatísticas contam). A avaliação aceita estrelas (`★★★☆☆`: as cheias contam). Colunas que a app não tem (idioma, preço) ignoram-se.
- **Importar:** aceita o CSV do Excel em português (separador `;`, acentos em Windows-1252) e o de outros programas (`,`). As colunas são reconhecidas pelo cabeçalho em português e inglês e podem ser corrigidas à mão. Só o título é obrigatório: uma célula ilegível (um ISBN que o Excel estragou para `9.78E+12`, uma avaliação de 9, um género fora da lista) fica de fora com um aviso e o livro entra na mesma; uma linha sem título é um erro. Vários autores separam-se por `;`, `|` ou `&` (uma vírgula fica dentro do nome: "Harari, Yuval").
- **Pré-visualização antes de guardar:** linhas lidas, prontas, repetidas e com erros, com o número da linha da folha (a primeira é a 2). Os repetidos (mesmo ISBN, ou mesmo título e primeiro autor, na biblioteca ou numa linha anterior) ficam de fora, a não ser que se peça para os juntar. Restaurar um JSON usa a mesma pré-visualização e valida cada livro como se tivesse sido escrito à mão; o que não passa fica de fora e é dito.
- **Ordem:** os livros importados ficam no fim da biblioteca, pela ordem do ficheiro (ou pela ordem que o JSON guardava). São escritos em lotes (400 livros ou 2 milhões de caracteres), validados todos antes do primeiro.
- **Capas** (importar, e "Capas em falta" na mesma página): procura-se a capa de cada livro sem capa, devagar e uma de cada vez (`/api/books/lookup` pelo ISBN quando o livro tem — a edição exata, sempre `sure` — e `/api/books/search` pelo título e autor quando não tem, ou o ISBN não deu capa). **Nada é guardado sem confirmação:** aparece uma lista com a capa encontrada ao lado do livro; as que são certas vêm marcadas, as que só parecem o livro (título parecido e o mesmo autor, como "Maias" e "Os Maias", ou uma gralha) vêm por marcar e com um aviso, e só se guardam as marcadas ("Usar N capas"), com a cor da lombada tirada de cada uma. Para sozinha se ficar sem internet, e pode ser parada. Enquanto procura há uma barra e "12 de 40 livros (9 capas encontradas)", no mesmo sítio do botão "Procurar as capas em falta" (e a página desce até lá quando a procura começa, também depois de uma importação). Cada livro com proposta tem "Outras capas" (abre o mesmo quadro do formulário, com várias capas, e a escolhida passa a ser a proposta, já marcada), e os livros para os quais não se achou nada ficam listados com "Escolher uma capa". As sinopses não se importam (ver `docs/API.md`).
- **Procurar a capa de um livro** (formulário do livro, junto a "Escolher uma imagem"): abre um quadro que procura pelo ISBN (todas as capas dessa edição) ou, sem ISBN, pelo título e autor (a capa de cada livro encontrado, os mais prováveis primeiro), até 6, para escolher uma. Só a capa muda; o resto do formulário fica como está, e a capa escolhida substitui uma imagem do aparelho se houver.

## Lista de desejos partilhada

- **Como se usa:** na página Lista, com "Lista de desejos" escolhido no menu, aparece "Partilhar a lista de desejos". Cria-se um link, copia-se e envia-se; quem o abre (`/w/<id>`) vê a lista sem conta, em tempo real, só para ler (cartões sem botões). Deixar de partilhar fecha o link de imediato; partilhar outra vez dá um link novo.
- **O que se vê:** só factos (título, autores, ISBN, editora, ano, páginas, géneros, endereço da capa e cor da lombada). Nunca notas, avaliação, sinopse, nem a imagem que ela escolheu no aparelho (é grande, e o endereço da capa chega). Os livros que já tem também não aparecem.
- **Como funciona:** o segredo é o id do link (22 caracteres, 128 bits aleatórios do `crypto`). `shares/{id}` guarda só `{ ownerUid, createdAt }`; as cópias públicas dos livros ficam em `users/{uid}/shares/{id}/books/{bookId}`, debaixo da dona, por isso as escritas dela não precisam de `get()` nas regras (o Firestore limita-os a 20 por lote). Qualquer pessoa lê uma partilha e as cópias dela _enquanto a partilha existe e é dessa dona_; ninguém lista as partilhas (só a dona procura as suas); só a dona escreve; uma partilha nunca muda de dona.
- **Manter as cópias certas** (`useWishlistSync`, dentro de `useLibraryBooks`, por isso corre em todas as páginas com sessão): ouve as cópias que existem de verdade e escreve só a diferença para o que a lista de desejos devia mostrar (`diffCopies`). Assim todos os caminhos (cartão, formulário, importação, apagar, edições feitas sem internet) ficam cobertos e dois separadores ou aparelhos concordam em vez de lutarem. Os livros de demonstração nunca se partilham.
- **Regras para publicar:** o `firestore.rules` muda neste passo e o CI não o publica: é preciso `firebase deploy --only firestore:rules`, senão a partilha não funciona em produção.

## Leitura, coleções e estatísticas

- **O que se regista de uma leitura:** no formulário, num livro lido: quando começou e quando acabou (datas); a avaliação e as notas estão sempre. A página em que vai e a opinião deixaram de aparecer no ecrã, mas continuam guardadas. As datas são texto `YYYY-MM-DD` (validado nas regras e no zod) e escrevem-se com `Intl` em UTC, por isso nunca andam um dia para trás ou para a frente com o fuso horário. Acabar antes de começar é erro. Passar um livro para "A ler" no cartão preenche o início com hoje, e para "Lido" preenche o fim com hoje, mas só se estiverem vazios: o que ela escreveu nunca é substituído. No cartão do livro aparecem, num livro lido, as datas; na lista, as datas e as estrelas.
- **Reler:** "Ler outra vez" (na página do livro, só num livro lido) guarda a leitura atual (datas, avaliação e opinião) em `previousReadings` (a mais antiga primeiro, até 50) e começa uma nova hoje, com o estado "A ler". As notas ficam, porque são sobre o livro. As regras do Firestore só verificam que `previousReadings` é uma lista de até 50; cada leitura é validada pelo zod (as regras não vão dentro de listas).
- **Coleções** (`src/lib/series.ts`; o código continua a chamar-lhes séries): uma coleção é uma coisa própria (`users/{uid}/series/{id}`: nome e, se ela souber, o total de volumes), e o livro aponta para ela (`seriesId`) com o número do volume (`volume`, de 1 a 999). O id da série vem do nome (sem acentos nem maiúsculas), por isso o mesmo nome é sempre a mesma série: dois separadores, uma importação e o que ela escreve nunca fazem "Haikyuu!!" duas vezes. No formulário do livro, "Coleção" é uma lista das que ela tem, com "Criar uma coleção nova…" (nome e total) ali mesmo; ao escolher uma coleção diz quantos volumes tem e quais faltam, e oferece o número do primeiro que falta (sem substituir um número que ela já escreveu). Na página Lista há um filtro "Coleção"; com uma escolhida aparece "Haikyuu!! — tens 12 de 45 volumes. Faltam: 13–45." e "Editar coleção" (mudar o nome ou o total, ou apagá-la: os livros ficam com o volume e saem da coleção). Os volumes na lista de desejos não contam como tidos. Sem total, só se mostram as falhas entre o primeiro e o último volume que tem.
- **Livros com a série só em texto** (de antes das séries, ou de uma importação ou restauro): o campo `series` (texto) é ligado a uma série pela própria app, uma vez e em qualquer página (`planSeriesMigration`); o texto passa a `seriesId` e o campo antigo é removido. A cópia de segurança e o CSV levam a série pelo nome (o JSON também os totais), e ao restaurar as séries criam-se primeiro, com o total.
- **O número do volume** aparece em baixo na lombada, direito (na estante 3D, dentro do anel da marca da editora nas brochuras e entre o título e as faixas douradas nas capas duras; na lombada em HTML também).
- **Cópia de segurança e CSV:** o JSON leva tudo (incluindo as leituras anteriores e a data em que cada livro foi juntado); o CSV leva série, número, datas, página e opinião, mas não as leituras anteriores. A importação reconhece datas `2026-02-10`, `10/02/2026`, `10-02-2026` e `10.02.2026` (dia primeiro, como em Portugal) e avisa das que não são datas.
- **Estatísticas** (a terceira folha da biblioteca, `StatsView`, `src/lib/stats.ts`; já não há uma página à parte). Quatro peças: **Em <ano>** (os livros acabados e as páginas lidas no ano atual, números grandes formatados com `Intl`), o **Top 5 autores** (com o número de leituras de cada), o **Livro favorito** e os **Géneros** (um círculo). O calendário e o "Ano em que mais li" saíram a pedido dela. As regras de contagem, escritas para a conta bater com a de quem conta à mão:
  - Uma leitura conta quando tem data de fim. A leitura atual de um livro só conta com o estado "Lido"; as leituras anteriores contam sempre. Reler conta outra vez. Lista de desejos, TBR e "A ler" não contam.
  - **Top 5 autores:** cada leitura conta para cada autor do livro; empata-se por ordem alfabética.
  - **Livro favorito:** o livro lido com melhor avaliação; num empate, o que acabou há menos tempo. Sem avaliações não há favorito.
  - **Em <ano>:** cada leitura acabada nesse ano conta um livro e as páginas do livro (basta a data ter o ano). Um livro sem número de páginas conta nos livros, não nas páginas, e a página diz quantos são.
  - **Géneros:** os cinco com mais leituras e "Outros" com o resto; um livro com dois géneros conta nos dois. O círculo usa as cores das lombadas (iguais de dia e de noite), e ao lado há sempre a lista com o nome e o número de cada fatia: a cor sozinha nunca diz qual é qual (`src/lib/pie.ts` calcula as fatias).
  - Os livros lidos sem data de fim não têm dia: não entram, mas a página diz quantos são, para ela poder acertar a conta. Os livros de demonstração não têm datas, por isso não contam.

- **Botão de voltar** (`src/lib/backStack.ts`, `useBackClose`): o que abre por cima da página (uma folha, um diálogo, um menu, o livro aberto na estante, a lista e as estatísticas) junta uma entrada ao histórico no mesmo endereço. Voltar (o botão, o gesto do telemóvel) fecha o de cima em vez de sair da app; fechar de outra forma tira essa entrada, por isso o voltar seguinte faz o que se espera. Se fechou porque ela seguiu um link, a entrada fica e é saltada depois (tirá-la desfazia a navegação).
- **60 fps:** as animações só mexem em `transform` e `opacity` (nada de `width`, `height`, `top` nem sombras animadas), e a inclinação dos cartões mede e mexe uma vez por frame. A estante 3D só desenha quando algo muda (`frameloop="demand"`), não desenha nada enquanto uma folha a tapa, desenha menos píxeis nos telemóveis e, se os frames de um movimento passarem de 20 ms, baixa a resolução um passo de cada vez (`src/lib/adaptiveDpr.ts`). Medido no Chromium com o CPU 4× mais lento: menus, lista e estatísticas a 16,7 ms por frame (p95 16,8 ms); o 3D só se mede a sério num aparelho com placa gráfica.

## Interface: botões, avisos, datas e partilha

- **Três aspetos de botão** (`src/components/ui/buttonStyles.ts`): cheio (a ação mais provável da vista), com contorno (as outras) e discreto (voltar, cancelar, limpar). Um botão discreto nunca é só texto sublinhado: tem uma área própria que aparece ao passar o rato e um estado de premido. O texto sublinhado fica só para ligações dentro de frases.
- **Voltar** (`BackLink`): uma seta `<` e uma palavra simples, numa área de botão (`toolbars.md › Use the standard Back and Close buttons`).
- **Avisos breves** (`Toast`, `src/lib/toast.ts`): ao guardar, uma mensagem curta com um visto no fundo do ecrã ("Guardado", "Livro adicionado"; sem ligação diz que ficou no aparelho e vai quando houver ligação). Sai sozinha em 2,6 s, não precisa de toque e é lida em voz baixa pelos leitores de ecrã (`feedback.md › confirm that a significant action or task has completed`). Uma falha é o contrário: fica até ser lida, diz o que fazer e tem botão (`WriteErrorNotice`).
- **Datas** (`DateField`): três escolhas sempre pela ordem dia, mês, ano, seja qual for o formato do telemóvel; um dia que o mês não tem não se oferece e, ao mudar de mês, o dia passa ao último do mês. Uma data a meio fica visível e é recusada ao guardar.
- **Partilhar a lista de desejos:** um botão com um avião de papel ao lado da pesquisa (só na página Lista, com "Lista de desejos" escolhido) abre um modal (`Modal`) com o link, "Copiar" e "Deixar de partilhar". Já não há página própria.
- **Duplicados:** dois livros com o mesmo título e autor não são o mesmo se forem volumes diferentes de uma série ou tiverem ISBN diferente (outra edição). Só o mesmo ISBN, ou o mesmo título e autor sem nada que os distinga, avisa.
- **Atalhos de teclado (só no PC):** teclas simples, poucas e sem tirar nada ao navegador (`keyboards.md`): `n` adiciona um livro, `/` vai à lista e pesquisa, `1`, `2` e `3` escolhem a estante, a lista e as estatísticas, `?` mostra a lista (`ShortcutsHelp`). Nunca com Ctrl, Cmd ou Alt (o Alt e as setas reordenam a estante), nunca ao escrever num campo, nunca com uma janela aberta. A regra está em `src/lib/shortcuts.ts` e o botão "?" só aparece com rato (`pointer-fine`) e a partir de `md`.
- **Estados** (`StateMessage`): a carregar, vazio e erro têm uma só forma: texto em serifa itálica no meio da altura livre, que assenta uma vez (`animate-rise`). Um erro é anunciado logo (`alert`, cor de perigo); os outros dois esperam (`status`). Pode levar um botão com o passo seguinte. Só se junta "tentar de novo" onde há mesmo uma nova tentativa possível.
- **Descer até uma secção:** a ligação "Funcionalidades" desliza em vez de saltar (`scroll-behavior: smooth` e `data-scroll-behavior` no `html`); com movimento reduzido salta, como o resto.

## Instalar e usar sem internet (PWA)

- **Instalar:** o manifesto (`/manifest.webmanifest`) e os ícones (`public/icons/`: 192, 512, "maskable" 512 e o do iPhone) fazem a app instalável no ecrã inicial, a abrir em `/library`, sem barras do navegador. Os ícones são os quatro livros do logótipo, feitos uma vez a partir de um SVG (não são gerados a cada pedido). No iPhone instala-se por "Adicionar ao ecrã principal" (as `meta` do Safari estão no layout).
- **O que o service worker guarda** (`src/lib/serviceWorker.ts`, servido em `/sw.js`): as páginas da app em cada idioma e o código delas (`/_next/static`), os tipos de letra, ícones e texturas, e as capas dos sites de livros (até 300, mostra a guardada enquanto vai buscar a nova). As capas pedidas com CORS (a textura 3D) e as pedidas por uma `<img>` guardam-se em caches separadas: uma resposta guardada para a `<img>` é opaca, e dá-la a um pedido com CORS faz esse pedido falhar (a capa nova não carregava na estante até recarregar). A cópia que a própria página guarda (`coverCache`) descarrega sem passar pela cache do navegador e volta a tentar uma capa que falhou ao fim de 30 s. As páginas leem-se da rede primeiro (esperam 4 s, para uma má ligação não deixar a app presa) e do aparelho quando não há ligação; o código lê-se do aparelho primeiro, porque o nome dele muda com o conteúdo. Nunca toca em `/api`, no auxiliar de sessão (`/__`) nem na base de dados (outro site: o Firestore guarda a sua própria cópia dos livros no aparelho).
- **A página de um livro** (`/books/<id>`) é a mesma página para qualquer livro: lê o id do endereço do navegador (`useBookId`) e não do que o Next envia com a página. Offline, um livro cuja página nunca foi aberta recebe a página guardada para "qualquer livro" e abre na mesma.
- **Versão nova:** o ficheiro `/sw.js` muda a cada deploy. A versão nova instala-se e **espera**: a app diz "há uma nova versão" com "Atualizar" e "Mais tarde"; só ao atualizar é que ela assume o controlo e a página volta a abrir uma vez, por isso uma página nunca é trocada debaixo das mãos dela. Uma página deixada aberta pergunta por versões novas de hora a hora e quando volta ao primeiro plano. Em desenvolvimento o service worker não se regista (esconderia as alterações).
- **Sem ligação:** um aviso no canto diz que se pode continuar, que o que mudar fica no aparelho e vai quando a ligação voltar (os livros por sincronizar já tinham a sua marca). Nunca se depende do que o navegador diz sobre estar online: é só informação.
- **Conflito de edição** (dois aparelhos a mexer no mesmo livro sem ligação), testado no emulador: cada edição muda só os seus campos, por isso campos diferentes ficam os dois; no mesmo campo ganha a escrita que chega por último ao servidor; um livro apagado num aparelho não ressuscita pela edição do outro (a edição é recusada).
- **O que não se guarda de início:** as páginas dos livros guardam-se por serem a mesma página, mas o código só entra no aparelho depois de ter sido usado ou de estar numa página guardada: a primeira abertura da estante 3D precisa de ter sido feita uma vez com internet.

## Realismo (3D)

- **Prateleiras flutuantes de nogueira:** tábuas grossas com cantos arredondados e veio de madeira real (fotografia CC0 da ambientCG, em `public/textures/`, com a licença ao lado), sem apoios à vista. A luz da janela, os reflexos do quarto (`RoomEnvironment`) e as sombras suaves mudam com a hora do dia.
- **Livros de verdade:** cerca de quatro em cada cinco são brochuras (capa fina e mole, lombada de papel impresso com o título inteiro, o autor e a marca da editora, vincos e desgaste) e os outros são de capa dura (tábuas que ultrapassam as páginas, tecido fotografado, letras douradas). O formato sai do livro (`bindingOf`); quando houver edição, será o utilizador a escolher a capa/edição.
- **Pormenores:** lombada ligeiramente arqueada, páginas com bordas de papel, livros mais finos e afastados, pequenas diferenças de altura e inclinação, e uma sombra de contacto na tábua.
- **As capas ficam guardadas no aparelho** (`src/lib/coverCache.ts`): uma capa descarrega-se uma só vez, guarda-se no armazenamento de cache do navegador e daí em diante lê-se de lá, por isso a estante, a lista e as estatísticas mostram-na logo (e à segunda abertura não há descarga nenhuma). Assim que a biblioteca abre, as capas que faltam descarregam-se em segundo plano, quatro de cada vez (`useCoverWarmup`). A estante 3D não espera por uma capa lenta: abre quando todas carregaram ou falharam, ou ao fim de 3,5 s, e as que chegam depois entram à medida que vêm. Uma capa de um site que não dá permissão para a guardar mostra-se pelo endereço dela, como sempre, e não se pede outra vez nessa visita. Isto vive na página e funciona também em `pnpm dev` (o service worker, que guarda as capas para uso sem internet, só corre em produção).

- **A capa tem a proporção da imagem:** o livro fica tão largo como a imagem pede (entre 0,55 e 0,85 da altura), sem esticar nem cortar. Uma imagem mais larga ou mais estreita do que esses limites é cortada ao centro, nunca esticada. Sem imagem, a capa lisa mantém a proporção de sempre.
- **Abrir um livro:** vem para a frente da estante, com a capa virada para nós, na zona do ecrã que o cartão deixa livre: à esquerda num ecrã largo (o cartão fica à direita) e na parte de cima, um pouco mais pequeno, no telemóvel (o cartão fica em baixo, por cima da estante). Acompanha a estante se ela estiver rodada para outra prateleira.
- **Filtrar:** os livros que o menu do canto não deixa ver levantam-se e caem da prateleira, e os restantes deslizam para os lugares novos.

## Página inicial (pública)

- **Ideia:** a própria app é a imagem da página. O herói é a biblioteca verdadeira dentro de uma janela (`Library` em modo `embedded`, a mesma do "Experimentar"): as três folhas (estante, lista e estatísticas), o menu do canto, cartão do livro e arrastar, com livros reais de vários idiomas e as capas verdadeiras (mostradas a partir da Open Library, nunca copiadas; a cor da lombada foi tirada de cada capa uma vez). Sem WebGL, as lombadas aparecem em HTML (`SpineRow`).
- **Idioma:** o seletor de idioma PT | EN (`LanguageToggle`) está no canto superior direito (página inicial, demonstração, login e páginas dos livros) e mantém a página onde está; na biblioteca vive no menu da conta. As sinopses e os géneros da demonstração seguem o idioma da página.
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

- **Folhas que sobem de baixo** (`Modal`, `useSheet`; é como se a folha fosse puxada de baixo): "Adicionar um livro" (o "+" do canto inferior direito, `AddBookDialog`) e "Editar <livro>" ("Editar" no cartão do livro, `EditBookDialog`) abrem **por cima da estante**, sobem do fundo do ecrã com animação e **descem** ao fechar. Os cantos de cima são redondos (`rounded-t-sheet`) e os de baixo são retos, porque a folha assenta na borda do ecrã. Tem um pegador no topo e fecha-se com Escape, com um toque no fundo escurecido, com o "X" ou **puxando-a para baixo com o dedo em qualquer sítio** (não só no pegador), como quem arruma uma folha: se o que está debaixo do dedo está no topo, descer o dedo arrasta a folha; se os campos estão a meio, o dedo faz scroll até subir de novo (`src/lib/sheetPull.ts`). Fecha quando passa de 120 px ou com um gesto rápido para baixo; se não, volta ao lugar. Enquanto há uma folha aberta, puxar para baixo nunca recarrega a página (`overscroll-behavior` em `globals.css`). Com o rato, arrasta-se o pegador. A janela só é construída enquanto está aberta, por isso o formulário de adicionar começa sempre vazio. Só há **uma barra de scroll** (a dos campos) e os botões ficam **presos em baixo**, fora da zona que rola: ao adicionar, "Adicionar livro" e "Cancelar"; ao editar, "Guardar alterações" e "Cancelar" e, à direita, "Apagar livro", que pergunta primeiro num pequeno alerta no meio do ecrã (`ConfirmDialog`, com "Manter" em primeiro e em foco). Já não há páginas para isto (`/books/new` desapareceu; `/books/<id>` fica só como endereço direto). O livro aberto a partir da Lista (`BookDialog`) sobe da mesma maneira.
- **Escolhas à medida da app:** nenhum `<select>` do navegador (a lista dele não segue o tema do dia e da noite): a coleção, o tipo, o estado e as datas usam o `Dropdown` da app (`variant="field"`: tão largo como a coluna e a mostrar só o que está escolhido, com o nome na etiqueta de cima), que usa as cores do tema.
- **Campos** (como no esboço dela): título e coleção (com o número do volume) lado a lado; autor (vários separam-se por vírgulas) e tipo; editora e número de páginas; a avaliação em cinco estrelas que ficam **amarelas** ao escolher; o estado num menu (Lista de desejos, TBR, A ler, Lido); e as notas. Num livro **lido** aparecem ainda as datas de início e de fim, e basta o ano (ou o mês e o ano): ela nem sempre se lembra do dia. A data guarda-se com a precisão que tem (`2024`, `2024-03` ou `2024-03-10`) e mostra-se assim ("2024", "mar. 2024"). A capa fica escondida atrás de "Capa" (e abre sozinha quando já há uma).
- **O que já não se vê:** a sinopse, as páginas, a editora, o ano, a página atual e a opinião saem do ecrã mas continuam guardadas e na cópia de segurança, e o formulário nunca os apaga ao guardar. O **ISBN** serve para procurar e identificar o livro (e para os duplicados); depois de guardado fica escondido.
- **Procurar o livro (só ao adicionar):** um interruptor "Pelo nome | Pelo ISBN ou código de barras" (`BookFinder`), com o nome primeiro. Pelo nome, escreve-se o título (e o autor) e envia-se o formulário (nunca a cada tecla, por causa dos limites dos serviços); aparece uma lista com capa, título, autores e ano, e cada livro tem "Escolher" (o livro escolhido **substitui** tudo o que estava no formulário; já pelo ISBN ou câmara o que escreveste nunca é substituído) e "Para a lista de desejos" (junta-o logo como desejado, sem o possuir, e avisa se já o tinha).
- **Guardar sempre à mão:** a barra com "Guardar" e "Cancelar" fica colada ao fundo da janela, por isso não é preciso descer o formulário todo. Se houver campos errados, diz que estão assinalados.
- **Campos:** fundo de superfície (destacam-se da página), texto de 16 px (o teclado do telemóvel não faz zoom), teclado numérico no número do volume.

## Géneros

- **Lista dela:** os tipos de um livro escolhem-se de uma lista, num menu em que se podem marcar vários (até 10), nunca escritos à mão, para o mesmo tipo não aparecer de duas formas. A lista começa com a da app (`src/lib/genres.ts`: romance, romance hot, ficção, clássico, fantasia, poesia, história…; o nome em cada idioma está em `Genres.<chave>` e o livro guarda só a chave) e ela muda-a na página **Os meus tipos** (`/library/types`, no menu da conta): cria tipos dela (`c-…`, com o nome dela, igual nos dois idiomas), muda o nome a qualquer um, e tira os que não usa (um tipo da app fica escondido e pode voltar; um dela é apagado; os dois saem dos livros que os tinham, depois de ela confirmar). Também se cria um tipo novo no próprio formulário, sem abrir outra folha. As mudanças guardam-se em `users/{uid}/genres` (`src/lib/genreCatalog.ts`) e vão na cópia de segurança. A lista partilhada mostra só os tipos da app.
- **Romance e romance hot:** "Romance" é o romance normal e "Romance hot" o explícito. Uma procura só marca um livro como hot quando a categoria o diz (erótico, hot, spicy); "Fiction / Romance" é romance normal.
- **Procura por ISBN:** as categorias que a Google Books devolve ("Fiction / Romance / General") são traduzidas para os géneros da lista (`genresFor`, no máximo 3); o que não corresponde a nenhum fica de fora.
- **Livros antigos:** um livro guardado com texto livre ("Romance", "Clássico") continua a abrir. Ao editá-lo, o texto passa para o género da lista que significa (Romance → Romance, Clássico → Clássico); o que não corresponde a nenhum deixa de aparecer.
- **Filtros e pesquisa:** o filtro por género e a pesquisa usam o nome no idioma da página.
