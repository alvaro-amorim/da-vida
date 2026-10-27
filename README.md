# ✨ Dá Vida

## Como avaliar o MVP

Experimento mobile de desenho e geração de imagem, com aplicativo e backend separados. O objetivo desta demonstração é o fluxo **desenho → solicitação → resultado**, com limites de MVP explícitos.

Para uma avaliação inicial sem consumo de IA, use o provider mock descrito abaixo. Confirme estados de carregamento, falha e nova tentativa, comparação entre desenho e resultado e salvamento da imagem. Uma demonstração em mock não comprova integração real com o provider.

A seção **Estado atual do backend** registra as limitações de autenticação e proteção do endpoint. As instruções seguintes separam aplicativo e Worker; não é necessário publicar o serviço para avaliar o código.

**Dá Vida** é um aplicativo mobile experimental em que crianças podem desenhar livremente em um canvas e usar Inteligência Artificial para transformar o desenho em uma ilustração colorida, mantendo a ideia e a composição original.

A proposta é tornar a interação com IA visual, simples e divertida:

**desenhar → tocar em Dar Vida → ver o desenho ganhar vida.**

> 🚧 Projeto em desenvolvimento — atualmente em fase de MVP.

---

## 🎨 Como funciona

1. A criança desenha diretamente no canvas.
2. Pode escolher cores, espessura, pincel ou borracha.
3. O desenho é convertido para uma imagem PNG.
4. O aplicativo envia a imagem para um Cloudflare Worker.
5. O Worker utiliza o **Cloudflare Workers AI** para transformar o desenho.
6. O resultado é devolvido ao aplicativo.
7. A criança pode comparar o desenho original com a versão gerada e salvar a imagem.

Não existe campo de prompt livre no aplicativo. A intenção é que a IA interprete o desenho que já existe, em vez de a criança precisar explicar em texto o que deseja gerar.

---

## ✨ Exemplo do fluxo

```text
┌──────────────────┐
│                  │
│     DESENHO      │
│    DA CRIANÇA    │
│                  │
└────────┬─────────┘
         │
         │  PNG / Base64
         ▼
┌──────────────────┐
│ Cloudflare Worker│
└────────┬─────────┘
         │
         ▼
┌──────────────────────────────┐
│    Cloudflare Workers AI     │
│                              │
│ FLUX.2 Klein 4B              │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────┐
│                  │
│     DESENHO      │
│   GANHA VIDA ✨  │
│                  │
└──────────────────┘
```

---

## 📱 Funcionalidades atuais

- Canvas de desenho com React Native Skia
- Desenho por toque
- 7 opções de cores
- 3 espessuras de pincel
- Pincel e borracha
- Desfazer
- Limpar desenho com confirmação
- Feedback háptico
- Botão **✦ Dar Vida**
- Loading animado com doodles e mensagens lúdicas
- Tratamento amigável de erros e nova tentativa
- Comparação entre desenho original e resultado
- Salvamento do resultado na galeria
- Interface mobile-first

---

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

## ☁️ Rodando o Worker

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
- testes automatizados;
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
