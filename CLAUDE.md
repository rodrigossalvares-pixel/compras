# Instruções para o Claude Code

Leia `RESUMO.md` antes de começar. Responda em português, com frases curtas e sem travessão.

## Estrutura

- `index.html`: tudo do app. Os blocos do script estão marcados com comentários `// ----------`.
- `config.js`: `window.FB` e `window.AVISOS`. Com `FB` em `null`, o app roda em modo local (localStorage), sem login. Sem `AVISOS`, a parte de avisos some.
- `avisos/`: worker da Cloudflare que manda as notificações. A chave secreta `VAPID_PRIVADA` fica só na Cloudflare. Se ela mudar, a pública muda no `wrangler.toml` e no `config.js`, e cada celular se registra de novo sozinho.
- `fb.js`: Firebase 13.5.1 empacotado. Gerado por `build/`. Não editar à mão.
- `sw.js`: cache para uso offline. Ao mudar qualquer arquivo publicado, subir a versão em `const V`.
- `firebase.json` e `.firebaserc`: o que vai para o endereço do app, `https://app-comprai.web.app`. Arquivo novo que não for do app entra em `ignore`.
- `firestore.rules`: regras do Firestore. Mudou aqui, precisa publicar no console do Firebase.

## Dados

Firestore, por lista (`code` = código do convite, 24 caracteres):

- `lists/{code}/items/{id}`: `name`, `qty`, `sec` (corredor), `note`, `st` (`list`, `cart` ou `off`), `at` (horário da última mudança), `by` (quem pôs), `who` (quem mexeu por último).
- `lists/{code}/trips/{id}`: `at`, `cut`, `place`, `total`, `by`, `items` (lista de `{id, name, qty, sec}`), `gone` (compra apagada, fica guardada para desfazer).
- `lists/{code}`: registro da lista, com `emails` (quem pode entrar, em minúsculas). Só o dono cria e muda, pelo console do Firebase. Sem ele, as regras recusam tudo dessa lista. Não apagar.
- `lists/{code}/push/{aparelho}`: celulares que recebem aviso: `sub` (assinatura do navegador), `uid`, `by`, `at`. Ao tirar alguém do campo `emails`, apagar também os registros dessa pessoa aqui.
- `users/{uid}`: `code` da lista da pessoa.

Liberar uma pessoa são dois passos, e sem o segundo o Google recusa o login:
1. Pôr o e-mail em `emails` da lista dela (lista nova: documento com código de 24 caracteres sorteado).
2. Cadastrar a conta com esse e-mail no Firebase Auth, com e-mail confirmado (`accounts` da API do Identity Toolkit). A criação de contas pelo app está fechada (`disabledUserSignup`), para estranho nem conseguir login. Quem já está cadastrado entra com o Google normalmente.

Modo local: as mesmas estruturas em `localStorage`, chaves `compras:d:items` e `compras:d:trips`. Também `compras:nome` e `compras:code`.

O `id` do item é o nome normalizado (`pao-de-forma`). Um item no carrinho passa a `off` quando uma compra fechada tem `cut` maior ou igual ao `at` dele.

## Regras de trabalho

- Manter um arquivo só (`index.html`) e sem framework, a não ser que o Rodrigo peça.
- Manter o visual: cores e fontes do `RESUMO.md`.
- Qualquer texto vindo do banco entra com `esc()` ou `textContent`. Nunca HTML cru.
- Manter compatível com dados já gravados: não renomear campos nem ids.
- Não pôr e-mail de usuário nem código de lista em arquivo: o repositório é público.
- Não usar lookbehind em regex (`(?<`): trava o app em iPhone com iOS anterior ao 16.4.
- Não pôr chave, senha ou token em arquivo. O `firebaseConfig` não é segredo e pode ir no `config.js`.
- Tudo grátis: não usar nada do Firebase que exija plano Blaze.
- Antes de dizer que está pronto, testar no navegador com servidor local, em largura de celular (360 px), e conferir o pedido item por item.

## Testar

Servidor local, na pasta do projeto:

```
npx serve .
```

O service worker só registra em `https` ou `localhost`. Para ver mudanças, recarregue com o cache limpo ou suba a versão no `sw.js`.

## Publicar

`npx firebase-tools deploy --only hosting` publica o app. O `git push` guarda o código e atualiza o endereço antigo (GitHub Pages), que só leva para o novo: é o bloco `endereço antigo` do `index.html` e o `ANTIGO` do `sw.js`. Fazer os dois sempre que mudar o app.

## Atualizar o Firebase empacotado

```
cd build
npm install
npm run build
```
