# Protótipo AURA

![Base escura com os três personagens e os seis LEDs na apresentação de 2025](aura-prototype-active-leds.jpeg)

A foto vem do acervo recebido. Mostra a base com Mobi, Nocti e Luno e não apresenta pessoas identificáveis. O programa acende os LEDs por **grupo de cor**. A posição das figuras não implica controle individual por personagem.

## Ligações lidas no programa

| Sinal | GPIO do ESP32 |
| --- | --- |
| RC522 SDA/SS, RST | 21, 22 |
| SPI SCK, MISO, MOSI | 18, 19, 23 |
| Verdes | 25, 26, 27 |
| Vermelhos | 33, 32, 14 |

O PDF menciona 5 V como possibilidade para o leitor. A [ficha técnica do MFRC522, tabela 1](https://www.nxp.com/docs/en/data-sheet/MFRC522.pdf) indica alimentação digital típica de 3,3 V e máxima de operação de 3,6 V no CI. Confira o módulo concreto, sua alimentação, níveis lógicos, terra comum e resistores individuais antes de ligar. Este mapeamento de software não substitui o esquema elétrico. Não recebemos um esquemático completo.

## Configuração do firmware

A versão original está no ZIP IoT. Em `firmware/`, o PlatformIO usa `esp32dev`, Arduino, `espressif32@9.0.0`, MFRC522 1.4.12 e monitor a 115200. A serial é USB, com uma mensagem por linha. A porta não está fixada no código.

1. Para recompilar com cartas próprias, copie `include/cards.example.h` para `include/cards.local.h` dentro de `firmware/`.
2. Preencha os três campos locais distintos com os UIDs das etiquetas autorizadas. Use dois dígitos hexadecimais por byte, maiúsculas e um espaço entre bytes. Para as cartas de 2025, a fonte privada é o `main.cpp` original. Mantenha o arquivo local e o binário fora da publicação.
3. Execute `pio run -e esp32dev` a partir de `firmware/`. O exemplo vazio permite compilar sem revelar identificadores e não reconhece as três cartas. Não há upload nesse comando.
4. Uma placa já programada com o protocolo de 2025 pode ser usada diretamente. Selecione a porta em `integration-server/.env`. Feche monitores que ocupem a porta antes de iniciar o Express.

## Roteiro de bancada pendente

- Verificar a inicialização e a sequência de teste. A abertura da porta indica acesso à serial, sem garantir que o leitor esteja funcionando.
- Escanear um QR, aguardar a instrução no app e aproximar a etiqueta de outro personagem. O jogo deve continuar bloqueado. Testar uma etiqueta desconhecida e depois a correta.
- Repetir com os três personagens. No jogo da memória, testar LEDs, acertar e errar. O firmware liga as três luzes da cor correspondente por aproximadamente um segundo.
- Desconectar e reconectar o cabo. Confirmar a retomada da leitura sem desbloqueio antigo.

O código usa esperas bloqueantes para LEDs e após cada leitura. Eventos rápidos podem sofrer atraso. A resposta HTTP confirma a escrita do comando, sem confirmação eletrônica de cada LED. O UID serve para associar uma carta a um personagem no protótipo e não deve proteger acesso a informações pessoais.
