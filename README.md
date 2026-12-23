# Mausritter — Fichas & Sessões

Aplicação single page para jogar Mausritter online: o mestre cria uma sessão, os jogadores entram pelo lobby e editam suas fichas. Tudo é sincronizado em tempo real por websocket (Socket.io).

## Rodando

Requer Node 18+.

```bash
npm install
npm run dev        # servidor (porta 3001) + cliente Vite (http://localhost:5173)
```

Produção (o servidor também entrega o cliente compilado):

```bash
npm run build
npm start          # http://localhost:3001  (PORT para mudar a porta)
```

Para jogar em rede local, os jogadores acessam `http://<ip-da-sua-máquina>:5173` em dev (ou a porta 3001 em produção).

## Estrutura

```
shared/            tipos, ficha em branco e regras do inventário (usados pelo cliente e pelo servidor)
server/src/        Express + Socket.io; sessões em memória, salvas em server/data/rooms.json
client/src/
  pages/           Home, CreateSession (mestre), Lobby (jogador), PlayerRoom, gm/* (telas do mestre)
  components/      CharacterSheet, Inventory, ItemCard, ItemPicker, Modal
  data/            catalog.ts (cartões de itens/condições) e tables.ts (tabelas aleatórias e preços)
  lib/             socket, dados, gerador de personagem, credenciais locais
```

## Como funciona a identificação

- **Mestre:** ao criar a sessão, recebe um token que fica no navegador (`localStorage`). Só quem tem o token entra como mestre.
- **Jogador:** entra pelo lobby com nome (e senha, se houver) e recebe um token próprio para voltar sem digitar a senha de novo.

## Imagens das criaturas

A aba **NPC's e criaturas** mostra o bestiário do livro, mais três criaturas da casa, como cartas. A arte de cada carta vem de `client/public/criaturas/<id>.png` (também aceita `.jpg` e `.webp`). Os ids são: `aranha`, `besouro`, `centopeia`, `cobra`, `coruja`, `corvo`, `fada`, `fantasma`, `gato`, `gigante`, `rato`, `ratazana`, `sapo` e `toupeira`. Sem o arquivo, a carta mostra a moldura vazia. A imagem é recortada para preencher um quadro 4:3.

## Tabelas

As tabelas marcadas com **“conferir com o livro”** foram reconstruídas de memória. Corrija o texto em `client/src/data/tables.ts` e remova `revisar: true`.

Mausritter © Isaac Williams (Losing Games), texto sob licença CC-BY 4.0.
