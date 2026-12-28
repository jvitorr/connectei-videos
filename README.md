# Connectei Vídeos

A campanha apresenta as ligações pelo WhatsApp no chat da Connectei. A versão principal para Instagram Reels tem 24 segundos, 1080 × 1920 e 30 fps. A versão horizontal de demonstração fica em `video/`.

## Vinheta reutilizável

O arquivo [connectei.html](reels/compositions/connectei.html) concentra o movimento. Os dois laços seguem os vetores de `ConnecteiMark`, o ponto entra com um salto e o desenho dá lugar a `logo2.png`. São 61 quadros a 30 fps, sem áudio ou texto de campanha, com o fundo escuro do tema.

Rode `npm run vinheta` na raiz para gerar, em sequência, `renders/vinheta-vertical.mp4` e `renders/vinheta-horizontal.mp4`. Para abrir uma das composições separadamente no Studio, rode `npm run vinheta:preparar` e depois `npx hyperframes preview .generated/vertical` ou `npx hyperframes preview .generated/horizontal`. Edite apenas a fonte em `reels/compositions/`. A próxima preparação reescreve as cópias.

Para outra campanha, use a montagem em [reels/index.html](reels/index.html) como exemplo. No editor de vídeo, insira o MP4 na primeira faixa e comece a próxima cena no quadro 61. A música pode tocar desde o primeiro quadro da abertura.

## Instagram Reels • Ligações pelo WhatsApp

A montagem em [reels/](reels/index.html) combina seis cenas com uma trilha instrumental original a cerca de 126 BPM. As viradas da bateria marcam as trocas entre o telefone, o computador e a nota privada. A [direção de movimento](referencias/README.md) combina a cadência da Figma com exemplos do catálogo HyperFrames. A faixa separada `reels/art/gestos.m4a` sincroniza sons de interface com o toque, os cliques e a resposta.

A tela do celular e a conversa no desktop vêm das prévias do RCA. Recriamos em HTML os detalhes ampliados do botão Ligar, da chamada e da nota privada. O relógio avança para o fim de uma ligação de 02:34 e o player mostra a mesma duração. A mensagem de entrega e os dados são ilustrativos. O vídeo não reproduz a voz de clientes.

| Comando | Resultado |
| --- | --- |
| `npm run reels` | Prévia vertical no Studio. |
| `npm run reels:capa` | Exporta a capa vertical de `reels/capa.html` em `renders/capa/`. |
| `npm run reels:check` | Validação incluindo a área segura do Instagram. |
| `npm run reels:render` | MP4 em `renders/ligacoes-reels.mp4`, com um worker. |

O arquivo `reels/index.html` contém a montagem e `reels/compositions/` os movimentos de cada cena. Os elementos gráficos ficam em `reels/art/`. Para trocar a música ou atualizar os materiais de marca, edite os originais em `video/assets/` e rode `npm run prepare`. O npm executa essa cópia automaticamente durante `npm ci`.

| Trecho | Cena |
| --- | --- |
| 0 a 2,03 s | Vinheta da Connectei. |
| 2,03 a 4,90 s | Anúncio de ligações pelo WhatsApp. |
| 4,90 a 8,73 s | Chamada recebida, toque e gravação no celular. |
| 8,73 a 14,43 s | Clique em **Ligar**, discagem e chamada em andamento no computador. |
| 14,43 a 18,23 s | A onda da chamada vira o player da nota privada. |
| 18,23 a 20,13 s | O atendente confirma o combinado por mensagem. |
| 20,13 a 24 s | Marca e convite para ligar pelo chat. |

## HyperFrames Studio e Codex

O [servidor MCP do HyperFrames Studio](https://hyperframes.studio/tools/mcp-server-for-video) está no perfil local do Codex com autenticação OAuth. Confira com `codex mcp get hyperframes`. Em outro Mac, use `codex mcp add hyperframes --url https://mcp.heygen.com/mcp/hyperframes/` e conclua a autorização. Não coloque credenciais no repositório.

O projeto editável fica em `reels/`. A composição e a exportação rodam no Mac. O catálogo também pode ser consultado com `npx hyperframes catalog --json`.

## Versão horizontal • 1920 × 1080, 24 fps

Neste Mac o ambiente já está instalado. Execute os comandos na raiz de `connectei-videos`.

| Comando | Resultado |
| --- | --- |
| `npm run dev` | Abre o HyperFrames Studio com a composição de `video/`. |
| `npm run frames` | Salva os principais enquadramentos em `renders/frames/`. |
| `npm test` | Confere marca, arquivos, variáveis, tempos e referências. |
| `npm run check` | Verifica a composição, o layout, as animações, o contraste e o áudio. |
| `npm run render` | Exporta `renders/ligacoes.mp4` com um worker em modo de baixa memória. |
| `npm run build` | Roda testes, validação e exportação em sequência. |

Para uma nova instalação, use Node.js 22.19+ com npm, FFmpeg e FFprobe. Rode `npm ci` e depois `npx hyperframes browser ensure`. O script `prepare` copia o GSAP local para o diretório do vídeo. O preview e a renderização não precisam carregar fontes ou scripts de uma CDN. O projeto foi testado no macOS.

## Roteiro de ligações

| Tempo | Cena | O que aparece |
| --- | --- | --- |
| 0–3,5 s | Abertura | Anúncio de ligações pelo WhatsApp no chat. |
| 3,5–9 s | Celular | Toque em **Atender**, chamada ativa e aviso de gravação. |
| 9–14,5 s | Computador | Conversa aberta, aproximação do botão **Ligar**, discagem e controles. |
| 14,5–20,5 s | Gravação | A nota privada na conversa nas duas telas, com ênfase no player. |
| 20,5–24 s | Assinatura | Marca no tema escuro e convite para abrir o chat. |

Os exemplos mostram estados de demonstração separados. As telas vêm de `previas-ligacoes/` e não contêm áudio de clientes. As funções foram conferidas no [RCA 2.1.200](https://github.com/jvitorr/connectei-rca/blob/918ff44895c0af4e20b223cbc25ca2a9b47a90c0/docs/qa/ligacoes-chat.md). Para ligar, são necessários linha configurada, perfil autorizado e contato individual. Avise o contato sobre a gravação. Quando disponível, o áudio fica na conversa como nota privada. Uma chamada recusada não gera gravação.

Edite os textos de abertura e encerramento em [video/index.html](video/index.html) ou passe valores ao renderizador. Para criar uma variante sem substituir a primeira exportação, escolha outro nome de arquivo.

```sh
npx hyperframes render video --low-memory-mode --workers 1 --strict \
  --variables '{"fecho":"Faça sua primeira ligação pelo chat."}' \
  -o renders/ligacoes-variante.mp4
```

As cenas ficam em [video/compositions](video/compositions) e os estilos em [video/promo.css](video/promo.css). Ao trocar uma captura, confira as posições do toque e do cursor. A câmera usa as dimensões originais das prévias. Ao alterar a duração, ajuste a cena, a montagem e a trilha na raiz do vídeo.

## Identidade visual

O pacote [assets/brand](video/assets/brand) traz uma cópia local dos arquivos do `connectei-rca`. A paleta e os vetores foram conferidos com a revisão `918ff4489`. A renderização não depende da pasta do RCA.

| Material | Uso |
| --- | --- |
| `logo/logo3.png` e `logo/logo2.png` | Versões horizontais para fundo claro e escuro, respectivamente. |
| `logo/mark.svg` | Símbolo com dois laços e ponto separados, extraído de `src/components/connectei-mark`. |
| `logo/` e `icons/` | Cinco PNGs originais da marca, favicons e ícones do app. |
| `fonts/fonts.css` | Gilroy 300, 400, 500, 700, 800, 900 e 900 itálico. As duas variantes Gotham estão preservadas. |
| [theme.css](video/assets/brand/theme.css) | Escalas de marca, cinza, verde, laranja e vermelho, tipografia, temas claro e escuro e cores do chat. |

O símbolo usa **#79388D → #A83C95 → #CE4891**. Para títulos, `--brand-gradient` usa os dois extremos a 135°. Para a interface, use `--primary`, `--paper`, `--ink` e `--secondary`. O atributo `data-theme="dark"` seleciona o tema escuro.

## Referências e REA Video

O [catálogo](referencias/README.md) liga as quatro referências em vídeo e os exemplos de interface a trechos específicos e decisões de direção. Os MP4 de origem ficam fora do Git. A pasta `video/` contém só o que o HyperFrames precisa para montar a peça.

O [REA Video](https://github.com/JuneYaooo/rea-video) está em `.venv` com Python 3.13 e OCR. A skill local fica em `.agents/skills/rea-video`. Para consultar os dados de uma mídia use `npm run rea -- probe renders/ligacoes.mp4`. Para recriar a CLI em outro Mac com Python 3.13 disponível, rode:

```sh
python3.13 -m venv .venv
.venv/bin/python -m pip install -r requirements-rea.txt
npm run rea -- --help
```

A CLI de análise é independente da renderização. As dependências locais, os MP4 das referências e os arquivos exportados ficam fora do versionamento.

## Connectei Lens 2.1.2

A campanha de 34,4 segundos está em [lens](lens/). Rode `npm ci` e use `npx hyperframes preview lens` para editar. `npm run lens:check` verifica a montagem. `npm run lens:render` exporta `renders/connectei-lens.mp4` em Full HD a 30 fps.

A captura de adição vem da demonstração no iPhone SE em velocidade 1,65×. A moldura de Pro Max é uma composição gráfica. Quatro cenas usam os pares de vídeos do app 2.1.2. A cena de luz azul usa as grades de quatro cores dos residuais no bloco e nos óculos. O comando `bash scripts/lens-media.sh ../connectei-lens` regenera as comparações a partir do código dessa versão. A montagem normal já inclui as mídias prontas.

O arquivo `film.js` sincroniza os valores e a régua com os vídeos. A faixa `lens/assets/trilha.m4a` usa o áudio do vídeo LangEase fornecido pelo solicitante, a 92,5% do andamento original, com fade final. Confirme os direitos de uso antes de divulgar.
