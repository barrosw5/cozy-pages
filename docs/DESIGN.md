# Design

Primeiro rascunho. A direção visual a sério só começa na Fase 13; até lá a app usa HTML simples e os tokens abaixo.

## Princípios

- Feita para uma pessoa, a usar numa livraria: leitura rápida, alvos de toque grandes, uma mão.
- Mobile first. Os ecrãs maiores acrescentam-se com breakpoints (`md:`, `lg:`).
- Tema claro e escuro, sempre com as cores do tema.

## Tokens

Vivem em `src/app/globals.css` e usam-se pelas classes do Tailwind, nunca com valores soltos.

| Token        | Claro     | Escuro    |
| ------------ | --------- | --------- |
| `background` | `#ffffff` | `#0a0a0a` |
| `foreground` | `#171717` | `#ededed` |

Por definir: tipografia, espaçamentos, cantos, cores de destaque e movimento.
