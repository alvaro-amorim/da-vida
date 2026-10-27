# Dá Vida

Aplicativo mobile experimental que transforma desenhos em ilustrações com IA.

[Guia técnico](docs/TECHNICAL_GUIDE.md) · [Aplicativo](app/index.tsx) · [Worker](worker/src/index.ts)

## Visão geral

O desenho funciona como entrada para a geração: a pessoa desenha no canvas, solicita a transformação e compara o original com o resultado. A interface não exige um prompt de texto livre.

**Estado:** MVP experimental. O projeto contém um provider mock para avaliar o fluxo sem geração real.

## Funcionalidades

- Canvas com cores, espessuras, pincel e borracha.
- Desfazer e limpeza com confirmação.
- Envio do desenho como PNG/Base64.
- Estados de carregamento, falha e nova tentativa.
- Comparação entre desenho original e resultado.
- Salvamento da imagem na galeria do dispositivo.

## Arquitetura e decisões

~~~mermaid
flowchart LR
  A[Aplicativo Expo] --> B[Canvas Skia]
  B --> C[Cloudflare Worker]
  C --> D[Provider mock ou Workers AI]
  D --> A
~~~

| Decisão | Objetivo |
|---|---|
| Provider isolado no Worker | Separar interface, contrato HTTP e serviço de geração. |
| Mock explícito | Avaliar integração e estados sem consumir geração de IA. |
| Imagem como referência | Preservar o desenho como entrada principal da experiência. |

**Stack:** Expo, React Native, TypeScript, React Native Skia e Cloudflare Workers.

## Executar em modo mock

Na raiz:

~~~bash
npm ci
~~~

Crie `.env` com base em [.env.example](.env.example). Configure `EXPO_PUBLIC_API_BASE_URL` com o endereço do computador acessível pelo celular, por exemplo `http://192.168.1.10:8787`.

No primeiro terminal:

~~~bash
cd worker
npm ci
npm run dev -- --var IMAGE_PROVIDER:mock --ip 0.0.0.0 --port 8787
~~~

Em outro terminal, na raiz:

~~~bash
npm start
~~~

Abra pelo Expo Go, com o computador e o celular acessíveis pela mesma rede. A configuração versionada do Worker seleciona `cloudflare`; o parâmetro acima escolhe o mock explicitamente.

O mock devolve uma resposta demonstrativa e não comprova a qualidade da geração real. O [guia técnico](docs/TECHNICAL_GUIDE.md) separa a configuração do provider real.

## Verificação e limites

O aplicativo possui lint e checagem de tipos. O Worker possui testes de saúde, CORS, entradas inválidas e geração demonstrativa; confira o provider do ambiente de testes antes de executar a suíte. Esses testes não foram reexecutados nesta revisão documental.

O endpoint de geração ainda não possui autenticação nem rate limit próprios. A disponibilização para usuários reais depende dessas proteções e da validação do fluxo em dispositivos. Não há demonstração pública ou build standalone documentados nesta versão.

## Documentação

[Setup completo, providers, endpoints, variáveis e verificações](docs/TECHNICAL_GUIDE.md).

A licença ainda não está definida no repositório.
