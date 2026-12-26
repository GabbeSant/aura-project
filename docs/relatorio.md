# Relatório de recuperação do AURA

Revisão local de 26 de dezembro de 2026. O resultado é uma edição para avaliação da equipe. O diretório para preparar a publicação é **somente `aura-project/`**. Extrações, evidências originais, ferramentas, testes descartáveis e builds foram mantidos à parte. Na etapa original de recuperação não houve commit, push, deploy ou upload para uma placa. O versionamento posterior começa em `main` com um commit da edição recuperada. O histórico acadêmico permanece no acervo de origem.

## 1. Inventário e procedência

| Material de entrada | Evidência | Decisão |
| --- | --- | --- |
| AURA2, backup do Drive | 273 entradas no ZIP, 183 arquivos fora do Git. Inclui `.git`, `.expo`, Android Gradle 8.14.3 e chave de debug. | Preservar para comparação e história. Não importar pastas nativas geradas. |
| AURA-Project-master | 118 entradas, 112 arquivos. O comentário do ZIP informa a revisão `65b2ad8`. | Base mobile, com três QR Codes adicionais. |
| TCC_final-main | 29 entradas, sete páginas, oito PNGs, CSS, scripts de autenticação e animação. Revisão indicada no ZIP `66d16c4`. | Base do site. Preservação do material gráfico, atualização da interface e do SDK. |
| servidor-esp32 | 4 entradas, com `server.js`, `package.json` e texto de orientação. Sem lockfile. | A implementação recebida diverge das demais fontes. Ponte reconstruída. |
| AURA Iot | 67 entradas. PlatformIO, C++ Arduino, ESP32, biblioteca MFRC522 1.4.12 em cache. | Preservar protocolo e lógica, separar identificadores e fixar versões testadas. |
| Fotos | 12 entradas e 11 JPEGs. Registros da apresentação, da equipe, cartazes e dispositivo. | Uma foto do protótipo sem pessoas identificáveis, sem EXIF detectado, reservada à revisão. Demais fotos fora do projeto. |
| Documentação final | PDF com 42 páginas, inclusive anexos de interface e montagem. | Original preservado fora do repositório. [Resumo público revisado](academic/README.md). |
| Banner de apresentação | Material gráfico do TCC criado no Canva em 30/10/2025, localizado após a recuperação inicial. | [PDF original, prévia WebP e procedência](academic/README.md#material-de-apresentação-original--2025). |

As contagens de entradas incluem pastas. O inventário privado ao lado das extrações contém os tamanhos e resumos SHA-256 das fontes. A leitura de arquivos identificou cópias locais de configurações antigas, rede e sessão. O diretório de trabalho inicial não tinha histórico Git próprio.

### Comparação das cópias mobile

Dos 109 caminhos comuns, **80 são idênticos byte a byte e 29 diferem apenas por CRLF/LF**. Os 29 abrangem as 23 telas, `App.js`, `index.js`, `react-native.config.js`, `.gitignore`, preferências do editor e texto de licença. Não houve diferença semântica nos arquivos compartilhados. As imagens comuns, fontes binárias, `app.json`, `eas.json`, manifesto de dependências e lockfile coincidem. O Drive traz 52 arquivos exclusivos em `android/` e 22 em `.expo/`, além do Git. O GitHub traz as três imagens de QR, que decodificam exclusivamente para as três cartas. Esses fatos sustentam a escolha do ZIP do GitHub.

Apenas o Drive trouxe objetos Git. O backup identifica `cristiann3010/AURA2` como repositório de origem. A referência `master` aponta para `11a0393`, de 08/12/2025. Há sete commits, de 10/10 a 08/12, atribuídos no histórico à conta `cristiann3010`. A árvore de trabalho difere desse commit em bloqueios, menus, jogos e configurações. A revisão do ZIP do GitHub não consta nesses objetos. Não é possível inferir a relação exata entre os históricos nem atribuir individualmente todas as entregas. Os créditos seguem a capa do [TCC](academic/README.md).

## 2. Versões e critérios

| Componente | Recebido | Escolha para revisão |
| --- | --- | --- |
| Mobile 1.0.0 | Expo 54.0.13, React 19.1.0, React Native 0.81.4, Camera 17.0.8, Navigation 7.1.18 e Native Stack 7.3.27 | Expo 54.0.38, React 19.1.0, RN 0.81.5, Camera 17.0.10, Navigation 7.5.5 e Native Stack 7.22.0. Patches do SDK e resolução compatível de dependências. |
| QR e prévia | react-native-qrcode-svg 6.3.15 e SVG transitivo | QR 6.3.60, SVG 15.12.1 explícito conforme SDK, jsQR 1.4.0 para câmera web local. React Native Web, React DOM e Metro Runtime habilitam o roteiro de apresentação. |
| Servidor 1.0.0 | Faixas Express ^4.18.2, SerialPort ^12.0.0 e CORS ^2.8.5 | Express 4.22.3, SerialPort 12.0.0 e CORS 2.8.6, com lockfile. |
| Site | HTML/CSS/JS e Firebase global 8.10.0 e compat 9.22.0 em páginas distintas | HTML/CSS/JS, Vite 7.3.8 e Firebase modular 12.19.0 com Firestore Lite. Um único SDK, módulos sob demanda, build reproduzível e configuração externa. |
| IoT | `esp32dev`, Arduino, plataforma sem versão e MFRC522 ^1.4.12 | Plataforma Espressif 32 9.0.0 e MFRC522 1.4.12, conforme compilação local. |

O app declarava duas pilhas de Firebase, leitores de câmera e áudio sem uso efetivo. O código de partida e das telas não os importava. Removemos esses pacotes da revisão mobile, preservando a integração Firebase do site. O plugin de câmera foi alinhado ao `CameraView`. A configuração de build permite HTTP local apenas por opção. A cópia para revisão não inclui identificador do projeto EAS de terceiros, assinatura privada nem arquivos nativos gerados.

## 3. Diagnóstico e reconstrução

| Tema | Problema encontrado | Correção |
| --- | --- | --- |
| Porta e rotas | Porta 3000, `/api/check/:cardId`, `/api/simulate/:cardId` e `/api/send`. O texto anexo e o app apontavam para 3001. | O [contrato reconstruído](architecture/README.md) usa os nomes esperados pelas telas e o formato das listagens. |
| Estado | Lista fixa de personagens de anime, resposta `allowed` e simulação que só alterava a última leitura. | Uma carta atual, `unlocked`, `connected`, indicação de modo, reset e validade de 15 s. |
| Serial e LEDs | Porta fixa, parser criado mas leitura de blocos brutos. Comandos `ACERTO` e `ERRO` não reconhecidos pela placa. | Processamento por linha, reconexão, lista restrita a `ACERTOU`, `ERROU` e `TESTE_LEDS`. Sem escrita livre. |
| Identificação | O QR aceitava substrings e oferecia abrir URLs. O segundo bloqueio consultava, simulava e abria o primeiro personagem. Havia atalhos diretos aos jogos. | Identificadores exatos, câmera apenas ao solicitar, seleção manual em demonstração e bloqueio compartilhado. Mobi usa `furry2`. |
| Rotas auxiliares | Gerador sem acesso normal e tela de espera que comparava a simulação consigo mesma. | Gerador conectado à seleção, limitado às três cartas. Validação reutilizada pelos três portões, encerrada ao perder foco. |
| Memória | `apiService` era referenciado sem definição. | Novo cliente HTTP com timeout, identificação de modo e feedback visual. Comunicação com LEDs só neste jogo, como no código original. |
| Outros jogos | Colisão dependia de campos internos da animação, bot podia jogar após reset, pontuação final de Mobi usava o valor anterior e posições podiam sair da área útil. | Escuta do movimento, cancelamento de temporizadores, placar final, limites de posição, validação de palpites e controles de retorno. |
| Site | Âncora `#app` inexistente, modal sem botão acionável, QR de instalação ausente, URL de exemplo, dados de contato diretos, SDKs misturados e scripts duplicados. | Páginas independentes com navegação móvel, textos, contraste, fontes locais, artes WebP, configuração de contas, QR derivado de link autorizado e estado de indisponibilidade. |

O diagrama acadêmico sugere POST para verificar carta e um pedido ativo de leitura à placa. O `fetch` das telas originais e as páginas 25 e 30 usam GET, enquanto o firmware emite a leitura espontaneamente. A reconstrução seguiu o código dos dois extremos. A implementação definitiva do servidor não foi encontrada como arquivo executável.

O [relatório de refinamento de 2026](refinamento.md) registra a etapa posterior com assistência de IA, a preservação do site de 2025 e a migração de nomes.

## 4. Estrutura entregue

```text
aura-project/
  README.md
  .gitignore
  mobile/                  # 23 rotas, 9 jogos, artes e QR
  integration-server/      # Express, serial e testes
  firmware/                # PlatformIO, exemplo de configuração e C++
  hardware/                # foto, pinagem e roteiro de validação
  website/                 # sete páginas atuais e sete legadas, Vite e Firebase
  docs/
    academic/              # leitura crítica do TCC
    architecture/          # contrato e sequência
    screenshots/           # capturas da recuperação
    testes.md
    relatorio.md
  tests/                   # contratos, navegador e emuladores
```

A [matriz de validação](testes.md) registra os comandos e resultados. **Sem hardware**, é possível selecionar ou identificar cartas, simular o RFID, abrir os três personagens, jogar os nove jogos e ver o feedback do jogo da memória. O site pode ser demonstrado sozinho. **Com hardware**, faltam confirmar cabo e porta, identificação real das três etiquetas, rejeição de cartas erradas, tempo das luzes e recuperação após perda da conexão. Nenhum teste de software substitui esses ensaios.

## 5. Privacidade e decisões antes de publicar

- **Originais**. Evitar compartilhar a pasta pai. Há matrículas, fotos de pessoas, identificadores de rede e de etiquetas, dados de projeto Firebase e EAS, arquivos de desenvolvimento e referências pessoais. A cópia de publicação exclui esses itens. Os nomes dos autores e as atribuições de licença foram mantidos. O arquivo de licença Kodchasan foi complementado a partir de Fontsource.
- **Imagens e autoria**. Confirmar com a equipe os direitos de distribuição das artes, da foto do protótipo e do código. Há imagens não utilizadas no ZIP que não foram copiadas para a edição final. As fotos da equipe e o PDF de 42 páginas do TCC não acompanham o repositório. O banner de apresentação é o único PDF incluído. Não foi escolhida uma licença coletiva sem autorização.
- **Site**. A configuração recebida é de cliente web. O ZIP não inclui regras Firestore ou exportação de permissões. Não se conclui que o projeto remoto seja aberto ou seguro. Revisar as regras propostas e os fluxos de dados de menores antes de habilitar contas. Definir contato institucional, política de retenção e responsável pelas exclusões. Testar provedores sociais e o APK real quando disponíveis.
- **API**. Restrita a loopback por padrão e sem autenticação nesse perfil. Exige credencial compartilhada ao sair do loopback. CORS limita origens de navegador, sem substituir autenticação. O valor no app é acessível ao cliente. Não publicar a ponte na internet. Reavaliar autenticação individual, isolamento por sessão e transporte protegido antes de expandir o uso.
- **Dependências**. Após a remoção de pacotes sem uso, a primeira auditoria do ambiente de teste registrou 40 alertas mobile, 4 no site e 0 no servidor. O ajuste do SDK, do lockfile e da dependência Node `@grpc/grpc-js` do Firebase pelo override 1.14.7 eliminou os alertas do site e reduziu os do app. O resultado final mobile tem 5 altos (`css-select`, `domutils`, `image-size`, `postcss`, `tar`) e 9 moderados na árvore do Expo, processamento de SVG/QR e ferramentas. São entradas diretas e transitivas do npm, não uma contagem de falhas comprovadamente exploráveis no APK. Planejar migração do SDK e regressão nativa antes de distribuir. Na preparação para Git, `npm audit --package-lock-only` reproduziu os 14 alertas do app e zero nas outras três árvores. Em uma cópia descartável, `npm audit fix --package-lock-only --ignore-scripts` manteve os mesmos totais. O npm sugeriu mudanças de versão principal com regressão do Expo e das bibliotecas de SVG e QR. Os lockfiles validados foram mantidos. Não foi executado `npm audit fix --force`.
- **Distribuição**. Confirmar pacote e assinatura Android, criar um APK revisado e testar instalação e permissões. O pacote não veio no acervo. A configuração de contatos e distribuição permanece vazia. Os resultados atuais autorizam revisão local, sem evidência de operação física nesta recuperação.

## 6. Portfólio e implantação

**Nome sugerido** — `aura-project`

**Descrição curta** — Projeto educacional do SENAI que combina cartas QR/RFID, ESP32 e nove jogos em React Native, com demonstração simulada e site institucional independente.

**Topics** — `react-native`, `expo`, `nodejs`, `express`, `esp32`, `rfid`, `mfrc522`, `platformio`, `qr-code`, `firebase`, `edtech`, `iot`, `senai`.

Para o site, usar hospedagem estática HTTPS com raiz `website/` e saída `dist/`. Para demonstrações, manter o servidor Node no computador ligado por USB à placa, ou usar `demo` local. Para o app, distribuir inicialmente a um grupo autorizado de testes depois da validação nativa. Não houve publicação.

**Avaliação técnica da recuperação — 8/10**, como protótipo de portfólio. A cadeia é demonstrável sem hardware, os contratos são testados e o site tem vida própria. A nota considera pendentes a validação física e nativa, a revisão de dependências e os limites de segurança de uma estação compartilhada. Não representa nota acadêmica nem avaliação de eficácia pedagógica.
