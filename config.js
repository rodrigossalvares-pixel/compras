// Configuração do Firebase. Com null, a lista fica só neste aparelho.
window.FB = {
  apiKey: "AIzaSyD-RED8-mXUGJSpjKXnNR4Wr8QVC6fq_Zc",
  authDomain: "compras-lista-wef0i.firebaseapp.com",
  projectId: "compras-lista-wef0i",
  appId: "1:686763802633:web:df2ea367901bb0ca5538d8"
};

// Avisos no celular (avisos/worker.js, na Cloudflare). A chave é a pública, não é segredo. Sem isto, a parte de avisos some.
window.AVISOS = {
  url: "https://comprai-avisos.comprai.workers.dev",
  chave: "BBBPzGyl1Dg2tGltgUl_s52Je_DNmao-ShHlFtgjprGIV4Sc4fUdoC4-sdHQpnDR9IESObC5ZJV0ZCCmSoRUSeM"
};
