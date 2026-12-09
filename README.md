# prototipo-envio-audio

Protótipo navegável do envio de áudio do PhizChat, para teste de usabilidade (Proposta 1).

Fluxo: **Início → Qual é o seu nome? → Conversas → grupo "Amigos para sempre"** (onde o teste acontece).
Cada tela tem seu endereço: `/inicio`, `/registro`, `/chat-list` e `/chat` (regras em `vercel.json`). A cada troca de tela o Contentsquare recebe uma página virtual com esse endereço.
O microfone é pedido ao tocar em "Começar teste". As telas vão até 395px de largura; no computador aparecem dentro de um aparelho.

A versão anterior (permissão de microfone + escolha entre Propostas 1 e 2) está na branch `backup/telas-antigas`.

## Registro dos participantes

O nome digitado é enviado para `api/registro` (função da Vercel) e salvo como um arquivo JSON em `registros/` no **Vercel Blob** do projeto.

Para ativar (uma vez, por quem é dono do projeto na Vercel):
1. Vercel → projeto `prototipo-envio-audio` → **Storage** → **Create** → **Blob**.
2. Conecte o Blob ao projeto (isso cria a variável `BLOB_READ_WRITE_TOKEN`) e faça um novo deploy.

Para ver os nomes: Vercel → Storage → o Blob do projeto → pasta `registros/`.
Sem o Blob conectado, o teste funciona normalmente; só o nome não fica salvo.

## /flow — protótipo navegável do fluxo de áudio

Pasta `flow/`, servida em `https://prototipo-envio-audio.vercel.app/flow` (Figma: Chat Screen · Mobile App, seção 21337-70886).
Cada estado tem URL própria, `/flow/<jornada>/<estado>` (ex.: `/flow/enviar/travado`). A moldura segue o mesmo UI do protótipo desktop-new-ui-2026: abas das funcionalidades no topo, barra lateral escura com as jornadas numeradas e a nota do estado atual (micro-interações, com botão de copiar), caixa "Simular" na Transcrição e seletor de idioma (PT / texto do Figma) no canto. No celular a barra abre pela aba "Estados" na borda esquerda. Setas ← → do teclado passam de estado.

Arquivos: `flow/index.html`, `flow/flow.css`, `flow/flow.js` (jornadas, estados e interações), `flow/icons.js` (ícones do Figma), `flow/assets/img/`.
