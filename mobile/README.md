# Aplicativo AURA

Base de 2025 recuperada com Expo SDK 54, React 19.1, React Native 0.81.5 e React Navigation 7. A versão para navegador é uma forma de demonstrar o mesmo app. O site institucional tem outro diretório e outro build.

## Primeiro acesso

Suba o [servidor de integração](../integration-server/README.md). Em `mobile/`, instale com `npm ci`. Use `npm run web -- --localhost` para a prévia no navegador. A origem padrão permitida é `http://localhost:8081`. Para uma alteração de porta ou host, ajuste `WEB_ORIGIN` no servidor. Redimensione a janela durante a partida. Cartas, botões e tabuleiros mudam de tamanho sem exigir recarregamento. Em janelas baixas, role para alcançar os controles.

No início, toque em **Jogar**. Em demonstração, selecione o personagem ou use a câmera. **Gerar QR das cartas** exibe cada identificador para leitura por outro dispositivo. O QR não concede acesso sozinho. Toque em **Simular leitura RFID**, aguarde a confirmação e abra **Aprender**. Volte ao menu para trocar de jogo ou à seleção para trocar de personagem.

## Celular na rede local

1. Copie `mobile/.env.example` para `mobile/.env`. O endereço padrão em loopback funciona quando navegador e Express estão no mesmo computador. No telefone, use o endereço acessível do computador em `EXPO_PUBLIC_API_URL`, com protocolo e porta, sem sufixo `/api`. No emulador padrão do Android, o host de desenvolvimento costuma ser acessível em `10.0.2.2`.
2. Configure `HOST` e `API_TOKEN` no Express para permitir a conexão de rede. Repita o valor em `EXPO_PUBLIC_API_TOKEN` somente no perfil de teste. É um controle compartilhado para laboratório e fica legível no bundle. Não o trate como segredo permanente.
3. Execute `npm start` para um cliente compatível com SDK 54, ou use uma instalação de desenvolvimento já preparada. Confirme rede, firewall e permissões de câmera. No navegador, use loopback ou uma origem segura para a captura.
4. Prefira HTTPS. Para builds locais Android destinados a uma rede isolada com HTTP, habilite `ALLOW_LOCAL_HTTP=true` antes de gerar o projeto nativo. Essa opção exige reconstruir o binário. O valor padrão é falso. Alterações de ambiente do cliente exigem reiniciar o Expo ou reexportar o app. No iOS, use um endpoint HTTPS compatível com a política de transporte do dispositivo.

`npm run bundle:android` e `npm run bundle:ios` exportam código e recursos. `npm run build:web` exporta a prévia web. Cada script grava em `dist/`, portanto escolha saídas separadas se precisar mantê-las ao mesmo tempo. O build nativo requer ferramentas e ambiente próprios. O identificador provisório `org.auraeducacao.portfolio` separa esta revisão da distribuição acadêmica. Escolha o identificador definitivo e o responsável pela assinatura antes de distribuir. Não há vínculo com a conta EAS antiga.

## Fluxo das 23 rotas

| Rotas | Comportamento |
| --- | --- |
| `Loading` e `Welcome` | Carregamento, retrato do trio e início. |
| `CardScanner` e `QRCodeGenerator` | Seleção, câmera sob demanda e geração dos QR originais. |
| `LunoUnlock`, `MobiUnlock` e `NoctiUnlock` | A leitura do QR escolhe o personagem e inicia a validação da carta. |
| `RFIDValidation` | Seleção manual da demonstração e componente comum aos três leitores. |
| `Luno`, `Mobi` e `Nocti` | Retrato, informações sobre o animal e acesso aos desafios. |
| `LunoGames`, `MobiGames` e `NoctiGames` | Três jogos por personagem, na ordem definida em [cards.js](cards.js). |
| Nove rotas de jogo | [Lista de jogos e arquivos](../README.md#nove-minigames). Cada arquivo de tela termina em `Screen.js`. |

O [mapa das cartas](cards.js) mantém os valores impressos em [assets/cards](assets/cards/) e separa o protocolo das rotas de interface. O navegador usa jsQR local. Android e iOS usam Expo Camera. A demonstração permite simular a aproximação. No modo real, o app pede a câmera e aguarda no servidor a etiqueta da mesma carta. Em caso de falha, confira a conexão do servidor e da placa. Não há troca automática para simulação.

As partidas ficam em memória. O jogo da memória também usa os comandos de LED. O site institucional, em suas duas edições, tem outro build e outro fluxo de contas.

## Apresentação adaptativa

O aplicativo foi criado pela equipe do TCC em 2025. O trabalho de 2026 com assistência de IA reorganizou a interface mantendo as ilustrações e as regras de pontuação.

- [Backdrop.js](Backdrop.js) acompanha a janela com `useWindowDimensions` e calcula a largura da arte a partir da altura e da proporção original. O céu estrelado cobre a janela. Os cenários dos jogos usam transições de cor nas bordas.
- [theme.js](theme.js) e [Panel.js](Panel.js) concentram as fontes Lilita One e Kodchasan, cores, cartões, botões, área segura e rolagem. [CharacterProfile.js](CharacterProfile.js) compartilha perfis e menus.
- [GameView.js](GameView.js) oferece instruções, placar, resultados e respostas às jogadas. O campo de Pega banana usa coordenadas lógicas e uma escala comum. Nocti e as frutas usam posições relativas. Nenhuma dessas medidas reinicia a partida.

Veja [evidências e limites da validação visual](../docs/refinamento.md).
