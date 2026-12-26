# Validação local da recuperação

Execução em Windows, Node.js 24.22.0, npm 11.19.1, Python 3.11 e Java 21. Os testes e builds foram executados em cópias de trabalho separadas dos arquivos destinados à revisão. Na chegada do material, a pasta de trabalho não tinha histórico Git próprio.

## Resultados

O [relatório visual](refinamento.md) registra a segunda etapa, com capturas comparativas. A validação de interfaces é do Chrome com Playwright. As etapas de integridade dos ZIPs e compilação do firmware foram executadas na recuperação anterior. A preparação para Git repetiu a auditoria dos quatro lockfiles, os testes Node, o percurso no navegador com finais de partida e os testes nos emuladores.

| Etapa | Evidência observada | Limite |
| --- | --- | --- |
| Integridade | Seis ZIPs extraídos e conteúdo de cada entrada comparado com o ZIP. SHA-256 dos sete arquivos de entrada conferido. | As revisões do GitHub vêm dos comentários dos ZIPs. |
| QR | ZXing decodificou os três JPEGs originais e uma captura do gerador. O Chrome leu os três JPEGs como quadros de vídeo sintéticos. | Sem câmera física ou condições reais de iluminação. |
| API e contratos | 11 testes Node passaram, sendo 5 da ponte, 3 de contratos e caminhos e 3 do site. | Serial simulada por um fluxo Duplex e parser SerialPort real. |
| App | Chrome com redimensionamento ao vivo nas nove resoluções. Visita às 23 rotas pelos QR e seleção manual, incluindo validação, informações e três menus. Mouse e toque simulado nos jogos. | O carregamento é transitório. A câmera recebe vídeo sintético. |
| Site | Vite conjunto e por edição. As 14 páginas passaram nas nove resoluções, com navegação nas duas direções e verificação de imagens. Builds isolados testados em duas origens. O axe não indicou violações na página inicial atual em desktop. | O axe cobre parte das verificações de acessibilidade. |
| Firebase | Emuladores locais com projeto descartável nas duas versões. No legado, cadastro, login, diálogo com QR de APK fictício, alteração de nome e saída. Na versão atual, cadastro, nome, troca de senha, logout, solicitação de recuperação, login com nova senha, persistência, link e QR de APK fictício. Leitura própria permitida. Rejeitados anônimo, outro titular, listagem e campo extra. | Sem e-mail externo, login social real, download ou acesso ao projeto antigo. |
| Expo | Compatibilidade verificada com a lista local do SDK. Exportações web, Android e iOS concluídas. Pré-build Android concluído. Configuração de HTTP local conferida com a opção ligada e desligada. | Pré-build gera projeto nativo. Bundles Hermes não são APKs nem IPAs. Android SDK e adb ausentes. iOS nativo exige ambiente Apple. |
| Firmware | PlatformIO 6.2.0, esp32dev, Espressif 32 9.0.0 e MFRC522 1.4.12. Compilação concluída com UIDs vazios. 7,1% de RAM e 22,6% de flash no relatório do compilador. | Não houve upload, abertura de serial física nem verificação de LEDs ou leitura real. |
| Dependências | Instalação e reinstalação por lockfile. Auditoria final sem alertas no site, servidor e ferramentas de teste. No app, 9 moderados e 5 altos. | Contagem da base do npm consultada na preparação para Git. Não atesta ausência de falhas. |

Nos jogos, o roteiro virou um par certo e outro errado, testou o comando dos LEDs, selecionou uma figura, pegou uma fruta, movimentou Mobi nos dois sentidos, escolheu um alimento, respondeu à contagem, verificou a rejeição de palpite fora do intervalo, tocou na coruja e jogou uma casa contra o bot antes de reiniciar. No segundo roteiro, as nove partidas chegaram às telas de resultado. Foram completadas cinco rodadas de figuras, 200 pontos de alimentação do elefante e as dez rodadas de cada desafio de escolha de Mobi. O teste aguardou os temporizadores, jogou contra a Lua e seguiu as pistas de Nocti. Os testes não esgotam todos os resultados aleatórios nem avaliam a eficácia educacional.

## Reproduzir

Use diretórios separados em um terminal na raiz. Os testes de navegador esperam os builds abaixo e portas de loopback 13001, 14175 e 18081 livres. O navegador intercepta a URL padrão da API da demonstração e aponta para o servidor de teste em 13001. Use a configuração padrão do app, sem token e sem URL pública. As próprias verificações iniciam e encerram os processos temporários. O teste institucional isolado não inicia a API.

```sh
npm ci --prefix integration-server
npm ci --prefix mobile
npm ci --prefix website
npm ci --prefix tests
node --test integration-server/bridge.test.js website/settings.test.js tests/contracts.test.js
npm run build --prefix website
npm run build:web --prefix mobile
npm test --prefix tests
```

A suíte usa Playwright Core com Chrome instalado. `BROWSER_CHANNEL=msedge` seleciona Edge. Com os pré-requisitos instalados, `node tests/browser.js site` ou `node tests/browser.js mobile` isolam os percursos. Capturas novas ficam em `tests/visual/`, pasta ignorada. Rode na raiz do projeto.

```sh
node tests/browser.js site --matrix
node tests/browser.js mobile --matrix
node tests/browser.js mobile --finish
```

O modo `--matrix` redimensiona a mesma janela, aguarda o layout e verifica excesso de largura, posição dos controles, carregamento de imagens e erros HTTP e de JavaScript. A seleção tem uma sequência própria de PNGs, inclusive no teste padrão. As demais capturas da matriz ficam em `tests/visual/matrix/`. O modo `--finish` amplia o roteiro para verificar resultados finais e leva alguns minutos por causa dos temporizadores originais. Execute os roteiros em sequência.

Para reproduzir o teste de contas, instale o Firebase CLI 14.27.0 e use Java 21, combinação verificada. A versão 16 disponível no ambiente pediu Java 25. Rode em `website/` com o projeto fictício indicado e sem credenciais reais.

```sh
firebase emulators:exec --only auth,firestore --project demo-aura "node ../tests/firebase.js"
```

A emulação usa as portas 9099, 8180 e 5180. O código de teste não permite acesso da página a domínios externos. A recuperação de senha só gera uma ação no emulador. Não compartilhe logs que possam conter links temporários.

Para exportar os pacotes em saídas separadas, execute em `mobile/`.

```sh
npx expo install --check
npx expo export --platform android --output-dir dist-android
npx expo export --platform ios --output-dir dist-ios
npx expo export --platform web
```

Para a verificação de configuração nativa, use `npx expo prebuild --platform android --no-install` em cópia descartável do app. Para o firmware, use `pio run -d firmware` da raiz com PlatformIO disponível. Os passos de validação física estão no [roteiro de bancada](../hardware/README.md).
