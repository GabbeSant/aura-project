# Integração do aplicativo com o dispositivo

A API em `integration-server/` é uma **reconstrução posterior**, baseada em três fontes concordantes. As telas enviam as requisições, o texto do servidor descreve a intenção e o firmware define as linhas seriais. As listagens do TCC completam o formato das mensagens. O site institucional não participa deste protocolo.

```mermaid
sequenceDiagram
    actor Pessoa
    participant App as App Expo
    participant API as Express
    participant Placa as ESP32
    Pessoa->>App: Lê QR ou escolhe a carta na demonstração
    App->>API: GET /api/health
    App->>API: POST /api/reset-cards
    alt Modo real
        Pessoa->>Placa: Aproxima etiqueta do MFRC522
        Placa-->>API: UNLOCK_FURRY1, 2 ou 3
    else Demonstração
        Pessoa->>App: Simular leitura RFID
        App->>API: POST /api/simulate-card/furry1
    end
    loop Enquanto a tela tem foco
        App->>API: GET /api/check-card/furry1
        API-->>App: cardId, unlocked, connected, mode, simulated
    end
    App->>API: POST /api/reset-cards
    App-->>Pessoa: Personagem, informações e jogos
    Pessoa->>App: Vira duas cartas na memória
    App->>API: POST /api/send-command
    alt Modo real
        API->>Placa: ACERTOU ou ERROU seguido de LF
    else Demonstração
        API-->>App: simulatedLed e simulated=true
    end
```

A verificação de disponibilidade acontece ao abrir a seleção. O reset da entrada marca o começo de uma tentativa. Aguarde a instrução antes de aproximar a carta. Para recomeçar, use **Reiniciar leitura**. O app cancela o agendamento ao perder o foco, espera cada resultado antes de repetir a consulta em cerca de 900 ms e limita cada requisição a cinco segundos.

## HTTP

Porta padrão 3001. O servidor devolve JSON e mantém o estado apenas em memória. `mode` vale `demo` ou `real`. `connected` descreve a porta física. Em demonstração, `simulated` é verdadeiro e `connected` permanece falso. Os erros podem conter apenas `error`.

| Método e caminho | Comportamento |
| --- | --- |
| `GET /api/health` | `status: online`, modo e conexão. |
| `GET /api/status` | Última carta válida, mapa booleano `cards` e último comando aceito. Não retorna UIDs. |
| `GET /api/check-card/:id` | Informa `unlocked` e `cardId` sem consumir a leitura. |
| `POST /api/simulate-card/:id` | Somente na demonstração. Simula a linha de leitura e devolve `success`. |
| `POST /api/reset-cards` | Apaga a leitura atual sem enviar comando à placa. |
| `POST /api/send-command` | Aceita JSON com `command` igual a `ACERTOU`, `ERROU` ou `TESTE_LEDS`. Retorna `success`, `command` e `simulatedLed`, nulo no modo real. |

```sh
curl http://127.0.0.1:3001/api/health
curl -X POST http://127.0.0.1:3001/api/simulate-card/furry2
curl http://127.0.0.1:3001/api/check-card/furry2
curl -X POST -H 'Content-Type: application/json' -d '{"command":"ACERTOU"}' http://127.0.0.1:3001/api/send-command
curl -X POST http://127.0.0.1:3001/api/reset-cards
```

Exemplo para shell POSIX, com demonstração local e sem credencial. Com `API_TOKEN` configurado, inclua `Authorization: Bearer <valor-local>` em todas as chamadas. O app manda `X-Aura-Mode` ao reiniciar a leitura e enviar o comando para impedir uma mudança de modo silenciosa.

- **400 / 413** indicam entrada inválida ou corpo acima de 1 KiB.
- **401 / 403** indicam credencial ausente ou inválida, origem não autorizada ou tentativa de simular em modo real.
- **404 / 409** indicam rota desconhecida ou conflito de modo.
- **503** indica serial indisponível ou falha de escrita.

## Estado e limites

Apenas `furry1`, `furry2` e `furry3` são aceitos. O leitor envia `UNLOCK_FURRY1`, `UNLOCK_FURRY2` e `UNLOCK_FURRY3`. O parser espera LF e remove espaços e CR. Linhas de diagnóstico não destravam o jogo. Uma leitura substitui a anterior. `UNKNOWN_CARD`, reset, desconexão e expiração em 15 segundos invalidam a leitura. A reconexão automática tenta reabrir a porta a cada três segundos.

TTL, carta única, reset inicial, cabeçalho de modo e bloqueio de simulação em modo real são decisões da recuperação. O estado é compartilhado por **uma estação e uma partida por vez**. Dois celulares simultâneos podem interferir um no outro. Não use o serviço como sistema de autenticação, serviço público ou servidor multiusuário.

O Express recebido expunha uma rota de escrita genérica sem validação. Não foi mantida. Também não há clientes para os atalhos `/api/memory-game/action` e `/api/test-leds` citados no texto do servidor. O aplicativo efetua ambas as ações pela lista de comandos permitidos.
