# Servidor de integração • reconstrução

Ponte Express entre o aplicativo e a serial USB do ESP32. Não recebe dados do site ou do Firebase. O arquivo do servidor de 2025 e o texto que o acompanhava descreviam contratos diferentes. Veja o [contrato implementado](../docs/architecture/README.md).

Em `integration-server/`, use Node.js 22.13+ ou 24, execute `npm ci`, `npm test` e `npm start`. Sem configuração, abre uma demonstração em loopback, sem instanciar a serial. Acesse `http://127.0.0.1:3001/api/health`.

Para modificar, copie `.env.example` para `.env` e reinicie o servidor.

| Campo | Padrão ou requisito |
| --- | --- |
| `AURA_MODE` | `demo` ou `real`. Valor desconhecido impede iniciar. |
| `HOST` | `127.0.0.1`. Para celular na mesma rede, use o endereço da interface de teste e restrinja o acesso no firewall. |
| `PORT` | `3001`. Inteiro de 1 a 65535. |
| `SERIAL_PORT` | Obrigatório em `real`. Use o nome atribuído à placa no computador. Exemplos de formato são `COM3` e `/dev/ttyUSB0`. |
| `API_TOKEN` | Opcional em loopback. Fora dele, obrigatório com pelo menos 16 caracteres. Defina um valor aleatório de teste e configure o app com o mesmo valor. |
| `WEB_ORIGIN` | `http://localhost:8081`. Permite uma origem exata do navegador para a prévia do app. Sem barra final. |

Use `AURA_MODE=real` com a [placa configurada](../hardware/README.md). A serial é aberta em 115200 baud. O modo real não simula se a conexão cair. O estado das cartas é temporário e compartilhado. A API foi projetada para demonstração local em uma estação. Mantenha-a fora da internet.

`npm test` usa portas efêmeras de loopback e um fluxo de bytes em memória. Não aciona um dispositivo real.
