# AURA • site institucional

Aplicação estática independente. Apresenta o projeto educacional do SENAI, as histórias de Nocti, Mobi e Luno, os jogos, o aplicativo Android e as orientações de uso. Os perfis existem somente no site. Não é necessário iniciar Express, Expo ou um dispositivo.

![Início do site](../docs/screenshots/website-home-desktop.png)

## De 2025 a 2026

A [equipe do SENAI Suzano](../README.md#autoria-e-evolução) desenvolveu o site de 2025 predominantemente à mão. A versão em [legacy/](legacy/) recupera as sete páginas da entrega acadêmica, as oito imagens PNG, as folhas de estilo e as animações originais. O arquivo recebido continua intacto na área privada. Esta cópia de execução corrige referências, navegação, compatibilidade dos formulários e conexão com os serviços de conta. Não inclui o número pessoal de contato nem chaves incorporadas ao código.

A versão de 2026 foi reformulada com assistência de IA. Usa textos e composição atualizados, imagens WebP, fontes locais, navegação responsiva e controles de teclado. Abra **Conheça a versão original — 2025** no rodapé de qualquer página. Na edição de 2025, use **Voltar à versão atual**. [Compare as edições](../docs/refinamento.md#site-institucional).

## Rodar apenas o site

Use Node.js 22.13+ ou 24 e npm. Na pasta `website/`, execute os comandos abaixo.

```sh
npm ci
npm run dev
```

Abra o endereço indicado pelo Vite. Para testar o resultado estático, rode `npm run build` e `npm run preview`. Para executar os testes básicos, use `npm test`.

O site abre mesmo sem `.env.local`. Nesse caso, os formulários indicam indisponibilidade e a navegação institucional continua funcionando. Não há cadastro fictício nem sincronização de dados de jogadores.

## Configuração opcional

Copie `.env.example` para `.env.local`. Reinicie o Vite ou gere o build novamente depois de editar. Tudo que começa por `VITE_` pode ir para o navegador.

| Variáveis | Comportamento |
| --- | --- |
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID` | Preencha as quatro chaves públicas de um app Web do projeto Firebase autorizado para habilitar contas. |
| `VITE_GOOGLE_LOGIN`, `VITE_FACEBOOK_LOGIN` | Use `true` só para provedores habilitados com domínios e redirecionamentos configurados. A entrada social também cria o primeiro perfil. |
| `VITE_CONTACT_EMAIL` | Endereço institucional para contato e solicitações de exclusão. Não há envio automático. |
| `VITE_APK_URL` | URL HTTPS de um APK autorizado. Ativa o botão e gera o QR localmente com o mesmo destino. Sem URL, ambos ficam ocultos. |
| `VITE_USE_EMULATORS` | Apenas no servidor de desenvolvimento. `true` substitui a configuração por `demo-aura` e direciona o SDK para os emuladores locais. |

O download foi concebido como distribuição por link público. A versão recebida esboçava um modal condicionado ao login, sem botão funcional ou APK real. Não use a URL pública para distribuir arquivos restritos. O login do site não desbloqueia jogos nem autentica chamadas à placa.

Na edição de 2025, o botão histórico de download abre um diálogo após o login, quando tanto Firebase quanto `VITE_APK_URL` estão configurados. O QR é gerado a partir desse endereço. A edição atual oferece o download público quando recebe uma URL válida. Os dois fluxos dependem de um APK já distribuído pela equipe.

## Contas e dados

A implementação mantém login por e-mail e senha, recuperação por e-mail, Google e Facebook opcionais, saída, nome e alteração de senha com reautenticação. O nome e a data de criação são gravados em `users/{uid}`, com o e-mail do provedor quando disponível. O perfil permite alterar o nome. Contas sociais sem senha usam o próprio provedor para credenciais. A exclusão é um pedido de contato e requer tratamento pela equipe em Authentication e Firestore.

A [configuração pública do Firebase](https://firebase.google.com/docs/projects/api-keys) identifica o projeto. Nunca use uma chave privada, credencial de serviço ou segredo OAuth em `VITE_*`. As [regras propostas](firestore.rules) restringem leitura individual e criação ao titular e atualização ao campo `name`. Não concedem listagem nem exclusão pelo cliente. Consulte os [exemplos oficiais de regras por usuário](https://firebase.google.com/docs/firestore/security/rules-conditions). As permissões da instância original permanecem desconhecidas.

Para testar sem serviços reais, use a [suíte de emuladores](../docs/testes.md). Não habilite o cadastro público antes de definir contato, público-alvo, retenção, responsáveis e procedimento de exclusão.

## Preparar hospedagem independente

1. Defina `website/` como raiz. Use `npm ci` para instalar, `npm run build` para compilar e `dist/` como único diretório público.
2. Sirva via HTTPS, incluindo os sete HTMLs atuais, `assets/`, `images/` e os sete HTMLs em `legacy/`. Os caminhos são relativos. Preserve as URLs `login.html`, `cadastro.html` e `perfil.html`. Não há necessidade de redirecionamento global para `index.html`.
3. Hospedagem estática é suficiente. Não envie fontes do projeto, arquivos de ambiente ou regras como parte do diretório público. O arquivo `firebase.json` acompanha os testes de regras e emuladores. Não contém configuração de publicação.
4. Se houver autenticação, confira o projeto escolhido, faça revisão das regras existentes, valide os provedores e aprove separadamente as alterações necessárias no Firebase. A entrega não alterou nenhum serviço externo.
5. Antes de oferecer um APK, confirme a origem, a assinatura, a versão e o endereço da API configurado no binário. Verifique o destino do botão e do QR em um aparelho real.

A identidade visual reaproveita as oito artes do site de 2025, otimizadas para WebP. O Vite empacota a tipografia Nunito e Lilita One via Fontsource. As páginas usam HTML, CSS e JavaScript com módulos. Nenhum arquivo da aplicação institucional depende de pastas vizinhas para a compilação.


### Hospedagens separadas

O build padrão gera o conjunto navegável numa única origem. Para dois sites independentes, use a mesma instalação de dependências de `website/` e os comandos a seguir.

| Edição | Desenvolvimento | Build | Diretório a servir | URL de destino a definir no build |
| --- | --- | --- | --- | --- |
| Atual | `npm run dev:current` na porta 5173 | `npm run build:current` | `dist-current/` | `VITE_LEGACY_URL` |
| Acadêmica | `npm run dev:legacy` na porta 5174 | `npm run build:legacy` | `dist-legacy/` | `VITE_CURRENT_URL` |

Os servidores de desenvolvimento isolados usam por padrão o endereço local da outra edição. Em domínios diferentes, defina as duas URLs absolutas das páginas iniciais no ambiente de build, com HTTPS para publicação. Sem essas variáveis, os builds de produção usam caminhos relativos para a disposição conjunta, com a versão antiga em `legacy/`. Cada saída tem seu próprio `index.html` e seus recursos. Para testar isoladamente, sirva cada saída como raiz HTTP. Revise os domínios autorizados do Firebase se usar contas. A sessão do navegador é específica de cada origem.

O código acadêmico usa a camada de compatibilidade do Firebase instalada pelo projeto. A edição de 2026 usa a API modular. Cada edição pode receber seu próprio ambiente. Nenhuma precisa iniciar Expo, Express ou uma porta serial.
