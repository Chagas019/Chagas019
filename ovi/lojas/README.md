# OVI nas lojas

| Pasta | O que é |
|---|---|
| `android/` | App da Google Play: abre o site em tela cheia (Trusted Web Activity) |
| `ios/` | App do iPhone: o OVI com fala em texto, vibração, lembretes sem internet, widget e Siri |
| `material/` | Textos e imagens das páginas das lojas |

O GitHub monta e testa os dois a cada mudança aqui (`.github/workflows/ovi-lojas.yml`).

Nome interno dos apps: `com.chagas019.ovi`. **Depois da primeira publicação ele não muda mais.**

## Antes de enviar

1. Escolher um e-mail de contato público e colocar em `OVI_CONTATO`, na Vercel.
2. Em Configurações → Pessoas, decidir quem pode criar conta. Para qualquer pessoa usar o app da loja, precisa ser "Qualquer pessoa". O limite diário protege a chave de IA.
3. Criar uma conta comum só para os revisores, com e-mail e senha para informar às lojas. Nunca a conta de quem administra.
4. No plano gratuito do Gemini, o Google pode usar as conversas. Para o público, use uma chave com pagamento ativo.

## Google Play

1. Criar a conta em https://play.google.com/console.
2. Criar o app: "OVI: assistente pessoal", português (Brasil), aplicativo, gratuito.
3. Em Teste interno, enviar o arquivo `ovi-1.aab` assinado e aceitar a assinatura pelo Google Play.
4. Em Integridade do app → Assinatura do app, copiar a impressão digital SHA-256 do **certificado da chave de assinatura do app** e somar à variável `OVI_ANDROID_DIGITAIS` na Vercel (separada por vírgula). Sem isto, o app abre com a barra do navegador.
5. Preencher a ficha com `material/textos.md` e `material/google/`.
6. Contas pessoais novas: teste fechado com 12 pessoas por 14 dias seguidos, depois pedir acesso à produção.

Versão nova: baixar `android-sem-assinatura` da montagem no GitHub e assinar com a mesma chave:

```bash
jarsigner -keystore ovi-envio.jks -signedjar ovi.aab app-release.aab ovi
```

Mudanças no site aparecem no app na hora, sem versão nova.

## App Store

1. Entrar no Apple Developer Program: https://developer.apple.com/programs/enroll/
2. Em https://appstoreconnect.apple.com, criar o app com o identificador `com.chagas019.ovi`.
3. Em Usuários e Acesso → Integrações, criar uma chave da API do App Store Connect com acesso de Administrador.
4. No GitHub, em Settings → Secrets and variables → Actions, criar:

| Segredo | Valor |
|---|---|
| `APPLE_TIME` | Team ID (em developer.apple.com → Membership) |
| `APPLE_CHAVE_ID` | Key ID da chave |
| `APPLE_EMISSOR` | Issuer ID |
| `APPLE_CHAVE` | Conteúdo inteiro do arquivo `.p8` |

5. Criar a etiqueta `ovi-ios-1` no Git. O GitHub assina e envia para o TestFlight.
6. Testar no iPhone pelo TestFlight, preencher a ficha com `material/textos.md` e enviar para revisão.

O envio automático só pode ser testado depois que a conta da Apple existir.
