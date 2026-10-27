# Guia técnico — Dá Vida

[Voltar à apresentação](../README.md)

Os caminhos de código e comandos abaixo partem da raiz do repositório. Esta referência descreve desenvolvimento e manutenção; não confirma por si só a configuração do ambiente publicado.

## 🤖 Inteligência Artificial

A geração acontece no backend através do **Cloudflare Workers AI**.

Modelo utilizado atualmente:

```text
@cf/black-forest-labs/flux-2-klein-4b
```

O desenho original é enviado como imagem de referência. O prompt utilizado pelo backend orienta o modelo a preservar os principais elementos, composição, posições relativas, silhueta e intenção do desenho, adicionando cores, profundidade, iluminação suave e detalhes amigáveis.

A geração utiliza atualmente imagens de saída em:

```text
768 × 768
```

O Worker também possui uma implementação `mock`, permitindo testar o fluxo sem realizar geração real.

---

## 🧠 Arquitetura

```text
Expo / React Native
        │
        │ desenho
        ▼
React Native Skia
        │
        │ PNG Base64
        ▼
Cloudflare Worker
        │
        ▼
Cloudflare Workers AI
        │
        ▼
FLUX.2 Klein 4B
        │
        │ imagem gerada
        ▼
Aplicativo
```

O aplicativo não acessa diretamente o modelo de IA. Toda a comunicação com o provider acontece através do Worker.

---

## 🛠️ Stack

### Mobile

- React Native
- Expo
- TypeScript
- Expo Router
- React Native Skia
- React Native Gesture Handler
- Expo Haptics
- Expo Media Library

### Backend

- Cloudflare Workers
- TypeScript
- Wrangler

### IA

- Cloudflare Workers AI
- FLUX.2 Klein 4B

---

## 📂 Estrutura principal

```text
da-vida/
├── app/
│   └── index.tsx
├── components/
│   ├── drawing/
│   └── generation/
├── services/
│   └── image-generation.ts
├── worker/
│   ├── src/
│   │   ├── index.ts
│   │   └── providers/
│   │       ├── cloudflare.ts
│   │       ├── mock.ts
│   │       └── types.ts
│   └── wrangler.jsonc
├── assets/
├── .env.example
├── app.json
└── package.json
```

---

## 🚀 Rodando localmente

### Requisitos

- Node.js 20.19 ou superior
- npm
- Expo Go
- Conta Cloudflare para testar a geração real
- Wrangler autenticado

Clone o repositório:

```bash
git clone https://github.com/alvaro-amorim/da-vida.git
cd da-vida
```

Instale as dependências:

```bash
npm install
```

Crie seu `.env` baseado no exemplo.

### Windows PowerShell

```powershell
Copy-Item .env.example .env
```

### macOS / Linux

```bash
cp .env.example .env
```

Configure:

```env
EXPO_PUBLIC_API_BASE_URL=http://192.168.X.X:8787
```

Em um celular físico, use o IP local do computador que está executando o Worker.

---

## ☁️ Geração real com o Worker

O modo mock está descrito no [README](../README.md). A configuração abaixo utiliza a conta Cloudflare e o provider real; é uma etapa opcional de integração.

Entre na pasta:

```bash
cd worker
```

Instale as dependências:

```bash
npm install
```

Autentique o Wrangler, caso necessário:

```bash
npx wrangler login
```

Execute o Worker com acesso ao Workers AI:

```bash
npx wrangler dev --remote --ip 0.0.0.0 --port 8787
```

Endpoints principais:

```text
GET /health
POST /generate
```

---

## 📱 Rodando o aplicativo

Em outro terminal, na raiz:

```bash
npx expo start
```

Abra o projeto pelo Expo Go. O computador e o celular devem estar acessíveis pela mesma rede durante os testes locais.

---

## 🔐 Variáveis e segurança

Credenciais e configurações privadas não devem ser commitadas.

Arquivos como:

```text
.env
.dev.vars
.wrangler/
```

estão ignorados pelo Git.

O arquivo `.env.example` contém somente uma configuração de exemplo. O binding do Workers AI é disponibilizado ao Worker pela própria Cloudflare, portanto nenhuma API key do provider fica embutida no aplicativo mobile.

---

## ⚠️ Estado atual do backend

O projeto ainda é um MVP.

O endpoint `/generate` atualmente não possui autenticação ou rate limiting próprios. Antes de disponibilizar o Worker publicamente para usuários reais, ainda será necessário adicionar medidas contra abuso e consumo indevido de recursos de IA.

---

## 🧪 Validação

Na raiz:

```bash
npx tsc --noEmit
npm run lint
npx expo-doctor
```

No Worker:

```bash
cd worker
npx tsc --noEmit
npx wrangler types --check
```

Há uma suíte Vitest em `worker/test/index.spec.ts`, com saúde, CORS, entrada inválida e geração demonstrativa. A configuração de teste lê `wrangler.jsonc`; confirme `IMAGE_PROVIDER=mock` no ambiente destinado ao teste de geração antes de executar `npm test -- --run`. Esta revisão documental não reexecutou essa suíte.

[Referência dos parâmetros de desenvolvimento do Wrangler](https://developers.cloudflare.com/workers/wrangler/commands/workers/).

---

## 🗺️ Próximos passos

Algumas possibilidades para evolução do projeto:

- proteção do endpoint de geração;
- rate limiting;
- melhorias adicionais na experiência mobile;
- testes em tablets;
- build standalone Android/iOS;
- otimização de prompts;
- evolução das ferramentas de desenho;
- ampliar os testes automatizados, incluindo a experiência mobile;
- publicação de uma versão demonstrativa.

---

## 💡 Motivação

O projeto nasceu da ideia de criar uma experiência de Inteligência Artificial voltada para criatividade infantil sem depender de prompts escritos.

Em vez de pedir para a criança descrever uma imagem, o próprio desenho funciona como a forma de comunicação com a IA.

O objetivo é fazer a tecnologia desaparecer por trás de uma interação simples:

> **Desenhe algo e veja sua criação ganhar vida. ✨**

---

## 👨‍💻 Autor

Desenvolvido por **Álvaro Amorim**.

---

## 📄 Licença

A licença do projeto ainda será definida.
