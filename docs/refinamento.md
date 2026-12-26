# Refinamento visual e preservação do AURA

O projeto de 2025 é obra coletiva da [equipe do TCC do SENAI Suzano](../README.md#autoria-e-evolução). A recuperação de 2026 usou assistência de IA na implementação, no design e nos testes. As comparações do app usam como referência a recuperação anterior a esta etapa. O arquivo acadêmico permanece preservado na área privada.

## Antes e depois

[Abra a galeria interativa](comparativo.html) em um navegador local. Selecione a resolução ou o jogo para conferir as duas capturas.

| Seleção em 1366 × 768 antes | Seleção depois |
| --- | --- |
| ![Coluna central e fundo deslocado](screenshots/before/card-selection-1366x768.png) | ![Três cartas alinhadas e fundo contínuo](screenshots/card-selection.png) |

O contêiner externo em `App.js` restringia o navegador inteiro a 480 px. Em 1366 px isso deixava 443 px de cada lado da coluna. No React Native Web a imagem interna conservava a dimensão intrínseca da arte vertical de 860 × 1527 e ultrapassava a coluna à direita. O recorte feito por `cover` não corrigia o referencial de largura. Em outras telas, medidas obtidas durante a importação dos módulos ficavam desatualizadas depois de alterar a janela.

[App.js](../mobile/App.js) agora deixa o navegador ocupar a janela e carrega as duas fontes uma vez. [Backdrop.js](../mobile/Backdrop.js) acompanha a altura com `useWindowDimensions`, calcula a largura proporcional da ilustração, ancora os planetas à direita e prolonga as cores da borda sobre toda a janela. As estrelas permanecem fora da área de toque. Os cenários de floresta e savana usam a mesma camada com transições nas bordas.

[Panel.js](../mobile/Panel.js) limita só o conteúdo, com área segura, rolagem vertical, retratos proporcionais e ações agrupadas. Em [theme.js](../mobile/theme.js) ficam espaçamentos, fontes, cores e limites. Em telas largas as opções formam fileiras. Em telas pequenas os menus se reorganizam verticalmente.

| Resolução | Referência | Resultado |
| --- | --- | --- |
| 360 × 640 | [Antes](screenshots/before/card-selection-360x640.png) | [Depois](screenshots/after/card-selection-360x640.png) |
| 390 × 844 | [Antes](screenshots/before/card-selection-390x844.png) | [Depois](screenshots/after/card-selection-390x844.png) |
| 430 × 932 | [Antes](screenshots/before/card-selection-430x932.png) | [Depois](screenshots/after/card-selection-430x932.png) |
| 768 × 1024 | [Antes](screenshots/before/card-selection-768x1024.png) | [Depois](screenshots/after/card-selection-768x1024.png) |
| 1024 × 768 | [Antes](screenshots/before/card-selection-1024x768.png) | [Depois](screenshots/after/card-selection-1024x768.png) |
| 1366 × 768 | [Antes](screenshots/before/card-selection-1366x768.png) | [Depois](screenshots/card-selection.png) |
| 1920 × 1080 | [Antes](screenshots/before/card-selection-1920x1080.png) | [Depois](screenshots/after/card-selection-1920x1080.png) |
| 2560 × 1440 | [Antes](screenshots/before/card-selection-2560x1440.png) | [Depois](screenshots/after/card-selection-2560x1440.png) |
| 3440 × 1440 | [Antes](screenshots/before/card-selection-3440x1440.png) | [Depois](screenshots/after/card-selection-3440x1440.png) |

Compare também as boas-vindas [antes](screenshots/before/welcome.png) e [depois](screenshots/welcome.png). O roteiro percorreu a seleção do celular ao ultrawide e voltou ao notebook sem recarregar o app.

## Navegação e jogos

O teste percorreu as 23 rotas, com três JPEGs originais reproduzidos por uma câmera sintética. A captura do [leitor](screenshots/qr-scanner.png) usa um quadro vazio para manter a câmera em espera. O [gerador](screenshots/qr-generator.png) codifica exclusivamente o identificador. A [espera de Mobi](screenshots/mobi-rfid-validation.png), os perfis de [Luno](screenshots/luno-profile.png), [Mobi](screenshots/mobi-profile.png) e [Nocti](screenshots/nocti-profile.png) e os [menus](screenshots/nocti-games.png) usam os mesmos comandos de retorno. As informações dos animais abrem com rolagem própria.

[GameView.js](../mobile/GameView.js) concentra instruções, placar, respostas e diálogos. O jogo da memória alterna entre três e quatro colunas. Os botões e os tabuleiros ficam juntos no fluxo de leitura. O campo de Pega banana usa uma escala comum para os itens, o jogador e as colisões. Nocti e as frutas acompanham a área disponível. Os critérios de vitória, tempo, pontos e número de rodadas foram preservados.

| Jogo em 1366 × 768 | Referência | Em jogo | Fim da partida |
| --- | --- | --- | --- |
| Jogo da memória | [Antes](screenshots/before/memory-game.png) | [Depois](screenshots/after/memory-game.png) | [Resultado](screenshots/results/memory-game.png) |
| Pega banana | [Antes](screenshots/before/banana-catch-game.png) | [Depois](screenshots/after/banana-catch-game.png) | [Resultado](screenshots/results/banana-catch-game.png) |
| Jogo da velha | [Antes](screenshots/before/tic-tac-toe.png) | [Depois](screenshots/after/tic-tac-toe.png) | [Resultado](screenshots/results/tic-tac-toe.png) |
| Lembrança do elefante | [Antes](screenshots/before/elephant-match-game.png) | [Depois](screenshots/after/elephant-match-game.png) | [Resultado](screenshots/results/elephant-match-game.png) |
| Elefante comilão | [Antes](screenshots/before/feed-elephant-game.png) | [Depois](screenshots/after/feed-elephant-game.png) | [Resultado](screenshots/results/feed-elephant-game.png) |
| Alimente o macaco | [Antes](screenshots/before/feed-monkey-game.png) | [Depois](screenshots/after/feed-monkey-game.png) | [Resultado](screenshots/results/feed-monkey-game.png) |
| Contagem de bananas | [Antes](screenshots/before/banana-counting-game.png) | [Depois](screenshots/after/banana-counting-game.png) | [Resultado](screenshots/results/banana-counting-game.png) |
| Toque da coruja | [Antes](screenshots/before/owl-tap-game.png) | [Depois](screenshots/after/owl-tap-game.png) | [Resultado](screenshots/results/owl-tap-game.png) |
| Adivinhação mágica | [Antes](screenshots/before/number-guessing-game.png) | [Depois](screenshots/after/number-guessing-game.png) | [Resultado](screenshots/results/number-guessing-game.png) |

Também foram verificados os estados de [acerto](screenshots/memory-game.png) e [erro](screenshots/memory-incorrect.png) com as cores retornadas pela ponte em demonstração. As partidas variam com o embaralhamento e o tempo de captura.

## Site institucional

| Entrega acadêmica de 2025 em execução | Reformulação de 2026 |
| --- | --- |
| ![Capa lilás com Nocti](screenshots/website-legacy-desktop.png) | ![Capa atual com o trio](screenshots/website-home-desktop.png) |

O site [acadêmico](../website/legacy/) conserva os HTMLs, PNGs, CSS e animações da equipe. Uma [folha complementar](../website/legacy/frontend/css/compatibility.css) acomoda formulários, retorno e telas pequenas. A cópia de execução corrige a âncora do app, o diálogo de download e a geração do QR. A camada de compatibilidade do Firebase usa a configuração de ambiente do site. Contatos pessoais e configuração antiga ficaram fora do pacote. Os links sociais identificam cada rede por texto para dispensar a fonte de ícones externa. As páginas acadêmicas de termos e privacidade retratam o material histórico e precisam de revisão antes da publicação.

No site [atual](../website/), a ampliação da imagem de Luno causava 4 px de excesso horizontal em 430 px. O limite da imagem foi corrigido. A navegação no rodapé funciona nas sete páginas de cada edição. [Instruções de build e hospedagem](../website/README.md) explicam as saídas conjunta e isoladas.

## Nomes e referências

A pasta de telas passou de `Screens/` para [screens/](../mobile/screens/). As rotas internas agora usam nomes sem o sufixo `Screen`. Os identificadores de protocolo permanecem em [cards.js](../mobile/cards.js). O nome visível, o QR, a tela de validação e o menu têm campos próprios. O app não publicava links externos para as rotas internas.

| Arquivo anterior | Arquivo atual | Rota | Referências revisadas |
| --- | --- | --- | --- |
| `AguardandoRFID.js` | [RFIDValidationScreen.js](../mobile/screens/RFIDValidationScreen.js) | `RFIDValidation` | Seleção manual e componentes de desbloqueio |
| `BemVindo.js` | [WelcomeScreen.js](../mobile/screens/WelcomeScreen.js) | `Welcome` | App.js e importação da tela |
| `LoadingScreen.js` | [LoadingScreen.js](../mobile/screens/LoadingScreen.js) | `Loading` | App.js e importação da tela |
| `scan.js` | [CardScannerScreen.js](../mobile/screens/CardScannerScreen.js) | `CardScanner` | App.js e importação da tela |
| `generateQR.js` | [QRCodeGeneratorScreen.js](../mobile/screens/QRCodeGeneratorScreen.js) | `QRCodeGenerator` | App.js e importação da tela |
| `furry1.js` | [LunoScreen.js](../mobile/screens/LunoScreen.js) | `Luno` | App.js, cards.js e CharacterProfile |
| `game1.js` | [LunoGamesScreen.js](../mobile/screens/LunoGamesScreen.js) | `LunoGames` | App.js, cards.js e GamesMenu |
| `TelaBloqueioFurry1.js` | [LunoUnlockScreen.js](../mobile/screens/LunoUnlockScreen.js) | `LunoUnlock` | Registro da rota, personagem e validação compartilhada |
| `furry2.js` | [MobiScreen.js](../mobile/screens/MobiScreen.js) | `Mobi` | App.js, cards.js e CharacterProfile |
| `game2.js` | [MobiGamesScreen.js](../mobile/screens/MobiGamesScreen.js) | `MobiGames` | App.js, cards.js e GamesMenu |
| `TelaBloqueioFurry2.js` | [MobiUnlockScreen.js](../mobile/screens/MobiUnlockScreen.js) | `MobiUnlock` | Registro da rota, personagem e validação compartilhada |
| `furry3.js` | [NoctiScreen.js](../mobile/screens/NoctiScreen.js) | `Nocti` | App.js, cards.js e CharacterProfile |
| `game3.js` | [NoctiGamesScreen.js](../mobile/screens/NoctiGamesScreen.js) | `NoctiGames` | App.js, cards.js e GamesMenu |
| `TelaBloqueioFurry3.js` | [NoctiUnlockScreen.js](../mobile/screens/NoctiUnlockScreen.js) | `NoctiUnlock` | Registro da rota, personagem e validação compartilhada |
| `jogo1.js` | [MemoryGameScreen.js](../mobile/screens/MemoryGameScreen.js) | `MemoryGame` | App.js e ordem do menu em cards.js |
| `jogo2.js` | [BananaCatchGameScreen.js](../mobile/screens/BananaCatchGameScreen.js) | `BananaCatchGame` | App.js e ordem do menu em cards.js |
| `jogo3.js` | [TicTacToeScreen.js](../mobile/screens/TicTacToeScreen.js) | `TicTacToe` | App.js e ordem do menu em cards.js |
| `jogo4.js` | [ElephantMatchGameScreen.js](../mobile/screens/ElephantMatchGameScreen.js) | `ElephantMatchGame` | App.js e ordem do menu em cards.js |
| `jogo5.js` | [FeedElephantGameScreen.js](../mobile/screens/FeedElephantGameScreen.js) | `FeedElephantGame` | App.js e ordem do menu em cards.js |
| `jogo6.js` | [FeedMonkeyGameScreen.js](../mobile/screens/FeedMonkeyGameScreen.js) | `FeedMonkeyGame` | App.js e ordem do menu em cards.js |
| `jogo7.js` | [BananaCountingGameScreen.js](../mobile/screens/BananaCountingGameScreen.js) | `BananaCountingGame` | App.js e ordem do menu em cards.js |
| `jogo8.js` | [OwlTapGameScreen.js](../mobile/screens/OwlTapGameScreen.js) | `OwlTapGame` | App.js e ordem do menu em cards.js |
| `jogo9.js` | [NumberGuessingGameScreen.js](../mobile/screens/NumberGuessingGameScreen.js) | `NumberGuessingGame` | App.js e ordem do menu em cards.js |

### Exemplos de recursos

| Origem | Destino | Uso atualizado |
| --- | --- | --- |
| `background.png` | `backgrounds/space-sky.png` | Céu de Backdrop |
| `batata.jpeg`, `f2.jpeg` | `backgrounds/moonlit-savanna.jpeg` e `backgrounds/savanna-sunset.jpeg` | Cenários noturno e do pôr do sol |
| `eleOi3.png` | `characters/luno/luno-star.png` | Carta e escolha da figura |
| `monkNormal.png` | `characters/mobi/mobi-seated.png` | Carta de Mobi |
| `owlzinha.png` | `characters/nocti/nocti-greeting.png` | Carta de Nocti |
| Retrato da coruja com nome informal | `characters/nocti/nocti-portrait.png` | Perfil de Nocti |
| `banana.png.png` | `games/food/banana.png` | Coleta, contagem e alimentação |
| `logotmp.png` | `icons/aura-icon.png` | Ícone, abertura, favicon e Android no app.json |
| Três JPEGs automáticos de `QrCodes/` | [luno-qr](../mobile/assets/cards/luno-qr.jpeg), [mobi-qr](../mobile/assets/cards/mobi-qr.jpeg), [nocti-qr](../mobile/assets/cards/nocti-qr.jpeg) | Os três foram lidos no teste de câmera |
| `prototipo.jpeg` | [aura-prototype-active-leds.jpeg](../hardware/aura-prototype-active-leds.jpeg) | README principal e montagem |
| `img/elefante.webp`, `img/macaco.webp`, `img/coruja.webp` | `images/luno.webp`, `images/mobi.webp` e `images/nocti.webp` | HTML da edição atual |

Os PNGs da entrega de 2025 conservam os nomes e caminhos acadêmicos. Os nomes das fontes e os avisos de licença estão em [assets/fonts](../mobile/assets/fonts/). O servidor, o firmware, a associação das etiquetas e os três conteúdos dos QR permaneceram inalterados.

## Verificação e limites

- Playwright com Chrome, mouse, toque emulado, mudança de orientação e redimensionamento na mesma sessão. A matriz inclui os dois sites, formulários, seleção, leitura, validações, perfis, informações, menus e jogos. O carregamento inicial e os resultados transitórios têm registros próprios. Cada captura corresponde a um estado do roteiro.
- Os 11 testes Node cobrem a integração HTTP, a serial simulada, os identificadores, as telas, os caminhos e a configuração do site. Os emuladores de Authentication e Firestore validaram os dois fluxos de contas. Confira [comandos e resultados](testes.md).
- O Vite gerou as duas edições em conjunto e isoladamente. O pacote de compatibilidade do Firebase gera um aviso de tamanho de módulo. A edição acadêmica mantém os PNGs originais, inclusive imagens grandes.
- Exportações Expo Web, Android e iOS e geração do projeto Android concluídas. Continuam pendentes aparelho e leitor físicos, captura óptica real, instalação de APK assinado, contas sociais externas e revisão da distribuição pela equipe. Não houve publicação.
