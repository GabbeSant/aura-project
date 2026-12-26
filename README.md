# AURA

**Cartas físicas, três personagens e nove minigames educativos.** Projeto coletivo do curso Técnico em Desenvolvimento de Sistemas do SENAI Suzano, apresentado em dezembro de 2025.

[![Página inicial do AURA com os três personagens](docs/screenshots/website-home-desktop.png)](website/README.md)

Uma carta de papel pode iniciar uma atividade no celular. A criança lê o QR Code, aproxima a carta do leitor e escolhe um desafio. No jogo da memória, o dispositivo também responde com luzes. O objetivo é trabalhar atenção, memória, raciocínio e coordenação, preservando a experiência de manusear as cartas.

<p align="center">
  <img src="hardware/aura-prototype-active-leds.jpeg" width="660" alt="Protótipo na apresentação de 2025 com Mobi, Nocti, Luno e os LEDs">
</p>



**Aprendizagem com Uso de Realidade Aumentada** é o nome histórico do TCC. O protótipo implementa reconhecimento de QR Code e validação por RFID. Não foi identificada uma implementação de realidade aumentada com sobreposição de objetos à câmera.

[Experimentar](#demonstrar-sem-a-placa) · [Jogos](#nove-minigames) · [Site](website/README.md) · [API](docs/architecture/README.md) · [Montagem](hardware/README.md) · [Testes](docs/testes.md) · [Relatório](docs/relatorio.md)

## Procedência desta edição

O histórico Git desta edição começa com a recuperação de 2026. O primeiro commit registra o conjunto recuperado em uma nova árvore de trabalho. Os cinco integrantes do TCC de 2025 estão nos [créditos acadêmicos](docs/academic/README.md).

O aplicativo deriva do arquivo `AURA-Project-master`, comparado com o backup `AURA2`. O site parte de `TCC_final-main` e o firmware de `AURA Iot`. A ponte HTTP e serial foi reconstruída com base no material de `servidor-esp32`, no aplicativo, no firmware e nas listagens do TCC. O [inventário de procedência](docs/relatorio.md#1-inventário-e-procedência) identifica as revisões disponíveis e explica quais históricos puderam ser conferidos.

## Duas edições do AURA

O [site acadêmico de 2025](website/legacy/index.html) foi desenvolvido coletivamente, de forma predominantemente manual. O [site atual](website/index.html) é uma reformulação de 2026 com assistência de IA. O rodapé das duas edições permite alternar entre elas. O site tem seu próprio Firebase e pode ser hospedado sem o aplicativo, a API ou o ESP32.

A recuperação e o refinamento de 2026 também tiveram assistência de IA no código do aplicativo, na organização dos recursos, nos testes e na documentação. A autoria do TCC permanece com a equipe identificada ao final. Veja o [relatório visual, as comparações e a tabela de nomes](docs/refinamento.md).

## Demonstrar sem a placa

Use Node.js 22.13 ou mais recente, preferencialmente 24, e npm. Os comandos partem da raiz deste repositório. A demonstração usa o mesmo servidor local e o mesmo aplicativo, com leitor e luzes simulados. Não exige conta, Firebase, câmera ou acesso a uma porta serial.

**Terminal 1 • servidor de integração**

```sh
cd integration-server
npm ci
npm start
```

**Terminal 2 • aplicativo no navegador**

```sh
cd mobile
npm ci
npm run web -- --localhost
```

Abra [localhost:8081](http://localhost:8081) com a porta 8081 livre. Se o Expo sugerir outra, alinhe `WEB_ORIGIN` no servidor. O layout acompanha a janela durante a partida, do celular ao monitor ultrawide.

1. Toque em **Jogar** e selecione Luno. A tela indica **Demonstração**.
2. Toque em **Simular leitura RFID**. O app só prossegue depois que a API confirma a carta correta.
3. Abra **Aprender → Jogo da memória**. Vire duas cartas. O texto indica a cor simulada e o resultado. **Testar LEDs** simula as duas cores.
4. Volte à seleção para experimentar Mobi e Nocti. **Gerar QR das cartas** permite mostrar um código a outro aparelho.

<p align="center">
  <img src="docs/screenshots/card-selection.png" width="23%" alt="Seleção de carta na demonstração">
  <img src="docs/screenshots/mobi-rfid-validation.png" width="23%" alt="Simulação da carta de Mobi">
  <img src="docs/screenshots/nocti-profile.png" width="23%" alt="Nocti e os acessos a jogos e informações">
  <img src="docs/screenshots/memory-game.png" width="23%" alt="Jogo da memória e indicação de LEDs simulados">
</p>

Capturas no Chrome. [Galeria interativa local](docs/comparativo.html) · [Compare a seleção de cartas antes e depois das correções](docs/refinamento.md#antes-e-depois). Para executar em um celular ou configurar a rede, consulte o [guia do app](mobile/README.md).

## Arquitetura

```mermaid
flowchart LR
  subgraph Ensino["Sistema educacional"]
    C["Carta física"] -->|QR Code| M["App React Native e Expo"]
    C -->|Etiqueta RFID| L["MFRC522"]
    L -->|SPI| E["ESP32"]
    M <-->|HTTP e JSON| S["Node.js e Express"]
    S <-->|USB serial 115200| E
    E --> V["3 LEDs verdes e 3 vermelhos"]
    S -.->|Apenas em demo| D["Leitor e LEDs simulados"]
  end
  subgraph Institucional["Site independente"]
    W["HTML, CSS e JavaScript"] --> A["Firebase Authentication"]
    W --> F["Cloud Firestore"]
    W -.->|Link opcional| P["APK autorizado"]
  end
```

O sistema educacional tem três componentes de software. O aplicativo interpreta os códigos, navega pelas atividades e consulta a API. O servidor associa as mensagens seriais à carta aguardada. O firmware lê o MFRC522 e controla os LEDs. **O site é independente** e mantém suas próprias contas. Não há compartilhamento de sessão ou pontuação.

## Nove minigames

| Carta | Jogo e arquivo | O que a criança faz |
| --- | --- | --- |
| Luno • elefante | [Jogo da memória](mobile/screens/MemoryGameScreen.js) | Vira cartas para encontrar seis pares. |
| Luno | [Lembrança do elefante](mobile/screens/ElephantMatchGameScreen.js) | Localiza a imagem igual ao modelo em cinco rodadas. |
| Luno | [Elefante comilão](mobile/screens/FeedElephantGameScreen.js) | Toca nas frutas antes que desapareçam. |
| Mobi • macaco | [Pega banana](mobile/screens/BananaCatchGameScreen.js) | Move o personagem, coleta bananas e evita obstáculos. |
| Mobi | [Alimente o macaco](mobile/screens/FeedMonkeyGameScreen.js) | Distingue uma fruta dos outros objetos. |
| Mobi | [Contagem de bananas](mobile/screens/BananaCountingGameScreen.js) | Conta de uma a nove bananas e escolhe o número. |
| Nocti • coruja | [Adivinhação mágica](mobile/screens/NumberGuessingGameScreen.js) | Usa pistas de maior ou menor para descobrir um número de 1 a 100. |
| Nocti | [Toque da coruja](mobile/screens/OwlTapGameScreen.js) | Acompanha a coruja e toca nela durante dez segundos. |
| Nocti | [Jogo da velha](mobile/screens/TicTacToeScreen.js) | Forma uma linha de três contra um adversário automático. |

## Modo real e API REST

O modo real precisa de uma placa já programada, leitor, cartas compatíveis e cabo de dados. Confira a [pinagem e a configuração privada dos UIDs](hardware/README.md). Em `integration-server/.env` defina `AURA_MODE=real` e `SERIAL_PORT`. Para o telefone, ajuste `HOST`, `PORT` e `API_TOKEN` no servidor e `EXPO_PUBLIC_API_URL` e `EXPO_PUBLIC_API_TOKEN` no app. Não existe passagem automática para a demonstração quando a porta falha.

| Carta | QR | Mensagem do firmware |
| --- | --- | --- |
| Luno | `furry1` | `UNLOCK_FURRY1` |
| Mobi | `furry2` | `UNLOCK_FURRY2` |
| Nocti | `furry3` | `UNLOCK_FURRY3` |

O cliente consulta `GET /api/health` e `GET /api/check-card/:id`. Para diagnóstico, use `GET /api/status`. A ponte oferece `POST /api/reset-cards`, `POST /api/simulate-card/:id` e `POST /api/send-command`. Os comandos são `ACERTOU`, `ERROU` e `TESTE_LEDS`. Consulte o [diagrama de sequência, os exemplos de requisição e os limites](docs/architecture/README.md).

## Site institucional

[![Página inicial do AURA com os três personagens](docs/screenshots/website-home-desktop.png)](website/README.md)

Para conhecer o projeto sem ligar o restante do sistema, execute apenas os comandos abaixo.

```sh
cd website
npm ci
npm run dev
```

A página apresenta os personagens, a proposta educacional, informações sobre o app e ajuda. Com a configuração do Firebase, oferece cadastro, entrada e edição de perfil. O botão de download e o QR correspondente aparecem quando há endereço HTTPS para o APK. Nenhum APK acompanhou o material. Para preparar hospedagem, use `npm run build` em `website/` e somente a saída `dist/`. Veja o [guia do site](website/README.md).

## Material de apresentação original — 2025

A equipe criou este banner no Canva em 30 de outubro de 2025, durante a elaboração do TCC no SENAI Suzano.

<p align="center">
  <a href="docs/academic/aura-original-banner-2025.pdf">
    <img src="docs/academic/aura-original-banner-2025.webp" width="420" alt="Banner original do AURA com Mobi, Nocti e Luno e o lema “Personagens que ensinam, cartas que falam, tecnologia que inclui.”">
  </a>
</p>

[Abrir o banner original em alta resolução (PDF, 10,7 MB)](docs/academic/aura-original-banner-2025.pdf)

## Testes e limites da recuperação

Depois de instalar as dependências do servidor, rode da raiz o comando a seguir.

```sh
node --test integration-server/bridge.test.js website/settings.test.js tests/contracts.test.js
```

A [matriz de testes](docs/testes.md) inclui instalações, navegação, jogos, leitor de QR com câmera simulada, API, emuladores do Firebase, exportações Expo, pré-build Android e compilação PlatformIO. Restam validações com aparelhos, placa, provedores externos e APK assinado. A API local mantém uma sessão por estação. Há alertas de dependências no app detalhados no [relatório de recuperação](docs/relatorio.md).

## Autoria e evolução

O TCC foi realizado por **Gabriel Santoni Espindola, Cristian do Nascimento Mariano, Josué Stain Bademian, Lucas Ribeiro Zamboti e Vinicius Rodrigues Pinhas**. A apresentação, os personagens, o firmware, os minigames e o site têm origem no trabalho coletivo de 2025. A [nota acadêmica](docs/academic/README.md) registra a procedência, a leitura do PDF e as diferenças encontradas.

A recuperação de dezembro de 2026, com assistência de IA, reorganizou as fontes, reconstruiu a ponte HTTP/serial e o cliente ausente, introduziu a demonstração identificada, corrigiu a navegação e os jogos, atualizou o site e acrescentou testes e documentação. Esta edição está em revisão. A publicação depende de confirmar créditos, direitos de uso de imagens e condições de distribuição com a equipe.
