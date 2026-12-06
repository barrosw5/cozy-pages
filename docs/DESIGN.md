# Design

Primeiro rascunho. A direção visual a sério só começa no passo 5 do roadmap; até lá a app usa HTML simples e os tokens abaixo.

tava a pensar no ecra de mostrar os livros ser tipo prateleiras com varios livros so dando para ver a lombar com o titulo e ao passar o rato por cima ou clicar neles no telemovel eles fazem animação de mostrar a capa e ao lado (no pc) a descrição e ou rating e em baixo (no tele) isso  
com outra opção para grelha com cards tambem e carrossel horizontal

## Princípios

- Feita para uma pessoa, a usar numa livraria: leitura rápida, alvos de toque grandes, uma mão.
- Mobile first. Os ecrãs maiores acrescentam-se com breakpoints (`md:`, `lg:`).
- Tema claro e escuro, sempre com as cores do tema.

## Tokens

Vivem em `src/app/globals.css` e usam-se pelas classes do Tailwind, nunca com valores soltos.

Cada cor guarda o valor claro e o escuro com `light-dark()`. Por defeito manda o tema do sistema; o seletor (sistema, claro, escuro) guarda a escolha no `localStorage` e põe `data-theme` no `<html>`, com um script no `<head>` para não piscar o tema errado.

| Token               | Claro     | Escuro    |
| ------------------- | --------- | --------- |
| `background`        | `#ffffff` | `#0a0a0a` |
| `foreground`        | `#171717` | `#ededed` |
| `muted`             | `#5c5c5c` | `#a3a3a3` |
| `border`            | `#d4d4d4` | `#333333` |
| `accent`            | `#2f5d50` | `#7fc4b0` |
| `accent-foreground` | `#ffffff` | `#0a0a0a` |
| `danger`            | `#b42318` | `#f97066` |

Por definir: tipografia, espaçamentos, cantos e movimento.
