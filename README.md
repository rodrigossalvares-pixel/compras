# Compraí

Lista de compras compartilhada, com histórico. Roda como app no celular (PWA), funciona sem sinal e sincroniza pelo Firebase.

Resumo do projeto em `RESUMO.md`. Instruções para o Claude Code em `CLAUDE.md`.

## Arquivos

- `index.html`: o app inteiro (telas, estilo e lógica).
- `config.js`: configuração do Firebase. Enquanto `window.FB = null`, a lista fica só no aparelho.
- `fb.js`: Firebase já empacotado. Não precisa editar.
- `sw.js`: deixa o app abrir sem internet.
- `manifest.webmanifest` e os ícones: nome e ícone na tela inicial. O desenho original é o `logo.svg`.
- `firestore.rules`: regras de segurança do banco. Cole no Firebase, em Firestore, aba Rules.
- `avisos/`: o servidorzinho que manda as notificações, na Cloudflare. Para publicar de novo: `npx wrangler login` e `npx wrangler deploy`, dentro da pasta.
- `build/`: só para gerar o `fb.js` de novo (`npm install` e `npm run build` dentro dela).

## Ligar o Firebase

1. Crie o projeto em console.firebase.google.com, sem Analytics.
2. Adicione um app Web, sem Firebase Hosting, e copie o `firebaseConfig`.
3. Crie o Firestore (Standard edition, modo produção) e publique as regras de `firestore.rules`.
4. Em Security > Authentication > Sign-in method, ative o Google.
5. Em Authentication > Settings > Authorized domains, adicione `app-comprai.web.app`.
6. Registre a lista: no Firestore, crie na coleção `lists` um documento cujo ID é o código do convite (24 letras e números). Nele, crie o campo `emails`, do tipo array, com o e-mail do Google de cada pessoa, em letras minúsculas. Quem não estiver nesse campo não entra, nem com o link. O link do convite é o endereço do app com `#L=` e o código no fim. A criação de contas pelo app fica fechada (Authentication > Settings > User actions), então cada pessoa também precisa ser cadastrada antes no Authentication, com o mesmo e-mail.
7. Troque o conteúdo de `config.js` por:

```js
window.FB = { apiKey: "...", authDomain: "...", projectId: "...", appId: "..." };
```

## Testar no computador

O app precisa de um servidor local (não abre clicando duas vezes no arquivo). Com o Node instalado, no terminal do VS Code, dentro desta pasta:

```
npx serve .
```

e abra o endereço que aparecer. Outra opção é instalar a extensão Live Server no VS Code e clicar em "Go Live" no canto de baixo. Para testar o login com Google assim, confira se `localhost` está em Authorized domains no Firebase.

## Publicar

O app fica em `https://app-comprai.web.app`, no Firebase Hosting (plano grátis). O `firebase.json` diz o que vai para lá. Na pasta do projeto:

```
npx firebase-tools login
npx firebase-tools deploy --only hosting
```

O endereço antigo, no GitHub Pages, só leva as pessoas para o novo. Ele é publicado sozinho quando a branch `main` vai para o GitHub.

Ao mudar qualquer arquivo do app, suba o número do `V` no começo de `sw.js` (ex.: de `compras-v3` para `compras-v4`), publique e envie para o GitHub. Os celulares mostram "Tem versão nova do app" com o botão Atualizar. Sem subir o número, ninguém recebe a mudança.
