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

Ainda nenhum. O primeiro aparece na passo 8 do roadmap (Google Books através de um route handler, com a chave só no servidor).
