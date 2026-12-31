# Compraí: resumo do projeto

App de lista de compras para casais, no lugar do Google Keep. Feito para o Rodrigo e a Mariana. Até a versão 13 o nome era Nossa Casa.
Atualizado em 30/12/2026.

## O que o app faz

- Funciona como app no celular (PWA): ícone na tela inicial, abre em tela cheia.
- Entrada com conta do Google. A tela da lista cumprimenta a pessoa pelo nome, com a data.
- Lista compartilhada: o que um marca aparece para o outro na hora.
- Funciona sem sinal: guarda no celular e sobe quando a internet volta.
- Itens separados por corredor automaticamente (hortifruti, carnes, limpeza etc.).
- Botão +: abre o cadastro com nome, quantidade, corredor (já sugerido) e observação. Enter no teclado põe direto.
- Vários itens de uma vez, separados por vírgula ou linha. Entende quantidade ("2 leite", "frango 1,5 kg").
- Não duplica item. Se já está na lista, só atualiza a quantidade.
- Carrinho: marcou, vai para "No carrinho", com o mais recente no topo.
- Fechar compra: guarda no histórico, com local e total opcionais.
- Cada item mostra quem pôs e quando. Ao abrir, a data completa e o dia da última compra.
- Histórico por mês, com total gasto. Traz de volta a compra inteira ou um item.
- Últimas mexidas: as 8 últimas ações, com quem fez e quando. Botão Desmarcar para clique errado.
- De sempre: todos os itens já usados, do mais comprado ao menos comprado, com busca. Tocar no item põe na lista de novo.
- Talvez esteja na hora: depois de 3 compras do mesmo item, sugere quando ele deve estar acabando.
- Convite por link, mandar a lista por mensagem, cópia de segurança (baixar e restaurar).
- Desfazer em quase tudo.
- Avisos: quem liga na aba Mais recebe notificação quando a outra pessoa põe item, mesmo com o app fechado. Vários itens seguidos viram um aviso só (espera 20 segundos, ou manda ao sair do app). Item desfeito não avisa.
- Sempre claro, em azul.
- Versão nova: aparece uma faixa com o botão Atualizar. Quem não tocar recebe ao fechar e abrir o app. Depois avisa "App atualizado", e o número da versão fica na aba Mais.

## Como está montado

- Sem framework. Um `index.html` com HTML, CSS e JavaScript.
- Firebase: Firestore (banco) e Authentication (login com Google), plano grátis Spark.
- Hospedagem: GitHub Pages, em repositório público.
- Avisos: `avisos/worker.js`, na Cloudflare (plano Free), em `https://comprai-avisos.comprai.workers.dev`. Não guarda nada. Lê os celulares da lista com o login de quem pôs o item, então valem as regras do Firestore.
- `sw.js` guarda os arquivos para abrir sem internet.
- Visual: claro e minimalista. Fundo branco, texto `#0e1330`, azul `#2340f0` só no que se toca, limão `#b9f24a` só sobre o azul ou o escuro. Tudo em Onest.
- Logo: `logo.svg`, um C que é também um carrinho de compras. Os ícones PNG saem dela.

## Custo

R$ 0, sem cartão cadastrado. Limites conferidos na documentação em 30/12/2026:

- Firestore grátis: 20 mil gravações e 50 mil leituras por dia.
- Login grátis: até 3.000 usuários ativos por dia.
- GitHub Pages: grátis em repositório público.
- Cloudflare Workers grátis: 100 mil avisos por dia. Passou disso, os avisos param até as 21h e a lista segue normal.

Não confirmado: o que acontece quando a cota do Firestore acaba no dia. O app mostra um aviso nesse caso.

## Decisões tomadas

- App web instalável, e não app de loja: grátis e sem aprovação.
- Login com Google, a pedido do Rodrigo.
- A lista é identificada por um código longo e aleatório que vai no link de convite. Só entra quem está logado com Google, tem o link e está com o e-mail liberado naquela lista.
- O app não cria lista nova. O banco só aceita lista registrada pelo dono (documento `lists/{código}`), e o campo `emails` desse registro diz quem entra. Para liberar ou tirar alguém, mude esse campo no console do Firebase.
- Cada casal tem a sua lista, e um não vê a do outro. Os e-mails ficam só no banco, nunca neste repositório, que é público.
- Cada conta guarda qual é a sua lista, para reabrir em celular novo.
- Nada de ligação com o Google Keep.

## Situação

Pronto e testado:
- O app, com 42 checagens automáticas passando (fluxos da lista, convite, sem internet, telas de 320 e 360 px).
- Protótipo visual dentro do Claude ("Compras protótipo").

No ar desde 30/12/2026:
- App no Firebase Hosting, plano grátis. Código no repositório público `compras` do GitHub.
- Projeto `compras-lista-wef0i` no Firebase, plano Spark. Firestore em São Paulo (`southamerica-east1`).
- Regras publicadas e testadas no simulador do Google (24 casos). Login com Google ligado.
- O login só funciona no endereço publicado. `localhost` não está autorizado no Firebase.

- Login com Google e gravação testados com duas contas na mesma lista.

Testado nos celulares (S24 Ultra, Android) pelo Rodrigo em 30/12/2026:
- Instalação, botão Atualizar e pôr itens na lista: funcionando e rápido.

iPhone: testado no motor do Safari (WebKit), com telas de iPhone 15 e SE. Falta um iPhone de verdade, principalmente o login pelo ícone da tela de início.

Falta testar:
- Usar sem sinal no mercado, no celular de verdade.
- Fechar uma compra de verdade e ver o histórico nos dois celulares.

## Endereço

https://app-comprai.web.app

Mudou em 30/12/2026, para o nome do dono não aparecer nas notificações (o Android sempre mostra o endereço do app). O endereço antigo, no GitHub Pages, leva para o novo e desliga os avisos antigos.
