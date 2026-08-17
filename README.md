# Dá Vida

MVP mobile infantil feito com Expo: a criança desenha em um quadro e toca em **Dar Vida** para receber uma ilustração gerada por IA. O app não possui login, banco de dados, câmera, upload de fotos ou coleta de dados pessoais. Somente o desenho criado no canvas é enviado ao Worker durante a geração; nenhuma imagem é persistida pelo backend.

## Requisitos

- Node.js 20.19 ou superior
- Expo Go no celular ou tablet
- Conta Cloudflare e Wrangler autenticado para usar o provider `cloudflare`

## Rodar o app

```bash
npm install
Copy-Item .env.example .env
npx expo start
```

No `.env`, defina a URL do Worker:

```env
EXPO_PUBLIC_API_BASE_URL=http://192.168.X.X:8787
```

Em um aparelho físico, `127.0.0.1` aponta para o próprio celular — nunca para o computador. Encontre o IP LAN do computador na mesma rede Wi-Fi (por exemplo, com `ipconfig`) e use-o no lugar de `192.168.X.X`. Reinicie o Expo após alterar a variável.

## Rodar o Worker localmente

```bash
cd worker
npm install
npx wrangler dev --ip 0.0.0.0 --port 8787
```

O `--ip 0.0.0.0` permite que o celular/tablet na mesma LAN acesse o Worker. Verifique-o pelo navegador ou terminal em `http://IP_DO_PC:8787/health`.

Para usar futuramente uma URL pública, faça deploy manualmente e configure `EXPO_PUBLIC_API_BASE_URL` com a URL `workers.dev`. O deploy **não** é executado automaticamente:

```bash
cd worker
npx wrangler deploy
```

## Providers de imagem

O Worker inicia em modo `mock`, configurado em [`worker/wrangler.jsonc`](worker/wrangler.jsonc). Ele retorna o próprio desenho e permite validar toda a sequência canvas → request → loading → resultado sem nenhum serviço externo.

Para testar o provider Cloudflare, altere temporariamente a variável no `wrangler.jsonc` para:

```jsonc
"IMAGE_PROVIDER": "cloudflare"
```

Depois rode `npx wrangler types` dentro de `worker` e inicie em modo remoto, porque Workers AI é remoto:

```bash
npx wrangler dev --remote --ip 0.0.0.0 --port 8787
```

O binding `AI` já está configurado. O provider Cloudflare usa `@cf/runwayml/stable-diffusion-v1-5-img2img`, com prompt fixo no backend, parâmetros centralizados e até três tentativas para indisponibilidade temporária. Não há prompt livre no app.

## Como usar

1. Desenhe com o dedo no quadro.
2. Escolha uma das sete cores, espessura, pincel ou borracha.
3. Use **Desfazer** ou **Limpar** (com confirmação) se necessário.
4. Toque em **✨ Dar Vida**.
5. Compare **Meu desenho** e **Com vida** e, se quiser, salve o resultado na galeria.

## Verificações

Na raiz:

```bash
npx tsc --noEmit
npm run lint
npx expo-doctor
```

No Worker:

```bash
npx wrangler types
npx tsc --noEmit
npm test -- --run
```

O salvamento solicita permissão da galeria apenas depois que a criança toca em **Salvar imagem**. Teste manualmente em um aparelho físico: desenho, troca de ferramentas, borracha, desfazer, limpar, botão inicialmente desativado, loading, erro de rede, resultado, alternância de comparação e permissão/salvamento na galeria.
