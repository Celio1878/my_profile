---
title: "Endurecendo UI Mobile em Expo SDK 58 e BYO OAuth: Corrigindo Crashes Skia, Isolamento de KeyboardProvider em Modais e Credenciais Self-Serve"
slug: "hardening-expo-sdk-58-skia-keyboard-controller-byo-oauth-posthub"
description: "Análise técnica detalhada sobre como eliminamos crashes silenciosos de Skia/Reanimated, travamentos de KeyboardAwareScrollView em Modais, sobreposições de tab bar e falhas de BYO OAuth no PostHub Mobile (Expo SDK 58) com manuais bilíngues."
date: "2026-12-14"
tags: ["React Native", "Expo", "Mobile", "Skia", "OAuth", "PostHub", "Local-First"]
lang: "pt-BR"
author: "Célio Vieira"
tldr:
  - "Montar o CoverStudioModal do Skia incondicionalmente executa matchFont na inicialização mesmo fechado; renderização condicional mais fallback try/catch elimina crashes silenciosos."
  - "Modais nativos do React Native se desconectam do KeyboardProvider raiz, travando KeyboardAwareScrollView e KeyboardToolbar; modais exigem KeyboardAvoidingView com safe-area insets enquanto abas precisam de overflow: hidden."
  - "BYO OAuth no Mobile sem relay de backend funciona com segurança via trampolim HTTPS puramente client-side (https://aldeon.app/postshub/oauth/callback + prefixo m. -> posthub://oauth-callback) e persistência no SecureStore."
  - "Unir um manual público bilíngue (/postshub/guide na Web e /credentials-manual com presentation: 'card' no Mobile) a guias inline por canal elimina dúvidas de configuração sem segredos em servidor."
---

## 1. Por Que Crashes Nativos e Sobreposições Só Aparecem no Dispositivo Real

Tipagem TypeScript estrita e testes unitários validam regras de negócio, mas raramente capturam armadilhas de renderização nativa entre **Expo SDK 58** (`react-native 0.88.1`), **worklets do Reanimated 4**, **Skia Canvas** e teclados **Edge-to-Edge no Android**. Durante uma varredura tela a tela no **PostHub Mobile** (`Celio1878/posts-mobile`) — cobrindo splash animada, todas as cinco abas (`dashboard`, `compose`, `queue`, `history`, `settings`) e todos os modais — identificamos sobreposições sutis, regressões de worklet e lacunas de BYO OAuth que só surgem no uso real.

---

## 2. Eliminando Crashes Silenciosos na Splash, Inicialização e Skia Canvas

Três padrões de falha silenciosa foram corrigidos entre a inicialização e o estúdio visual:

1. **Execução Eager de `matchFont` no Skia:** O `CoverStudioModal` permanecia montado na aba Compose com `visible={coverStudioVisible}`. Como o React Native continua executando o corpo do componente quando `Modal` tem `visible={false}`, `matchFont()` rodava na montagem da aba — quebrando a tela caso a fonte do sistema falhasse. Retornar `null` quando `!visible`, renderizar `{coverStudioVisible && <CoverStudioModal ... />}`, e proteger `safeMatchFont` com `try/catch` eliminou o crash.
2. **CSS Blur Não Suportado e `runOnJS` Depreciado na Splash:** A `AnimatedSplashScreen` utilizava `filter: 'blur(35px)'` e `runOnJS` depreciado junto a `Dimensions.get('window')` no escopo de módulo. Substituir o blur CSS por círculos concêntricos em camadas, migrar para `scheduleOnRN` de `react-native-worklets`, adotar `useWindowDimensions()` e adicionar um timer fallback de dispensa impediu qualquer travamento na abertura.
3. **Sobreposição de Texto em Capas Skia `16:9`:** Fonte fixa de `26px` em um canvas `16:9` escalado fazia títulos longos colidirem com subtítulo e rodapé. Limitar títulos (`fontSize: 18`, `lineHeight: 23`, máximo 3 linhas em `y = 70`) e ancorar o rodapé em `previewHeight - 16` manteve proporções `16:9`, `1:1` e `4:5` legíveis em qualquer largura.

---

## 3. Resolvendo Isolamento de `KeyboardProvider`, Scroll em Modais e Tab Bar

O `react-native-keyboard-controller` melhora muito formulários no Android Edge-to-Edge e iOS, mas duas regras de fronteira exigem atenção:

- **`Modal` Nativo Cria Outro Root:** Montar `KeyboardAwareScrollView` ou `AppKeyboardToolbar` dentro de `Modal` do React Native (`EditPostModal`, `CoverStudioModal`) ocorre fora do `KeyboardProvider` raiz, causando travamento de scroll ou deslocamento errado. Dentro de modais nativos, `KeyboardAvoidingView` com folga de `useSafeAreaInsets().bottom` garante rolagem fluida e botões de Salvar/Cancelar sempre acessíveis.
- **`overflow: 'hidden'` em Abas com `AppKeyboardToolbar`:** Quando recolhida, a `AppKeyboardToolbar` desloca-se para fora da tela; sem `overflow: 'hidden'` no container (`compose.tsx`, `settings.tsx`) e `opacity="FF"` opaco, a barra pode vazar sobre a tab bar inferior.
- **Gestos no Android e `formSheet` Empilhados:** No `NotificationsModal`, envolver a `FlatList` em `TouchableWithoutFeedback` bloqueava o scroll no Android — mover o backdrop para um `Pressable` irmão (`StyleSheet.absoluteFill`) restaurou a rolagem imediata. Da mesma forma, abrir `/credentials-manual` a partir do modal `formSheet` de canal passou a usar `presentation: 'card'` em `_layout.tsx` para evitar empilhar dois `formSheet` no iOS.

```tsx
// Backdrop irmão evita capturar gestos de scroll da FlatList no Android
<Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
  <View style={styles.overlay}>
    <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
    <View style={styles.sheet}>
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle} numberOfLines={1}>Notificações</Text>
        <TouchableOpacity onPress={onMarkAllRead}>
          <Text style={styles.markAllText}>Marcar todas como lidas</Text>
        </TouchableOpacity>
      </View>
      <FlatList data={items} renderItem={renderItem} />
    </View>
  </View>
</Modal>
```

Também movemos a sincronização de paginação em `history.tsx` de dentro do `queryFn` do React Query para um `useEffect`, removemos um `TouchableOpacity` aninhado colapsado no grid 2×2 de `MetricCard` em `dashboard.tsx` e aplicamos `flexWrap: 'wrap'` ou rolagem horizontal em filtros e ações (`PostCard`, `queue.tsx`, `models.tsx`) para acomodar textos longos em português sem sobreposição.

---

## 4. BYO OAuth Mobile Zero-Cloud Sem Relay de Backend

Provedores OAuth sociais (LinkedIn e X) rejeitam esquemas customizados (`posthub://`) na lista de Redirect URIs, exigindo URLs `https://`. Como o PostHub v2 é **100% zero-cloud** (sem rotas de API na Vercel e sem servidor intermediário), o fluxo BYO OAuth Mobile usa um trampolim HTTPS puramente client-side:

```text
App Mobile (startByoPkceOAuth, state = "m.<nonce>")
  └─> Abre OAuth do Provedor (redirect_uri = "https://aldeon.app/postshub/oauth/callback")
        └─> Provedor redireciona com ?code=...&state=m.<nonce>
              └─> OAuthCallback.tsx client-side detecta o prefixo "m."
                    └─> Redireciona imediatamente para posthub://oauth-callback?code=...&state=m.<nonce>
                          └─> App troca PKCE direto com o provedor e salva no SecureStore
```

Dois ajustes tornaram esse fluxo determinístico: o `ApiService` agora persiste Client/App IDs e Secrets BYO no `CredentialStore` (`expo-secure-store`) e encaminha `redirectUri` de forma consistente, enquanto `ChannelConfigModal` usa `hydratedSettingsRef` para evitar que hidratações assíncronas sobrescrevam campos durante a digitação e exibe `res.message || res.reason` em alertas de erro.

---

## 5. Manuais Bilíngues Self-Serve (Web + Mobile)

Mesmo com o OAuth ajustado, obter credenciais em **LinkedIn**, **X (OAuth 2.0 PKCE e OAuth 1.0a)**, **Meta (Página Facebook + Instagram Business + upgrade para token permanente)**, **Substack (`substack.sid` / Copy-as-cURL + toggle de e-mail)** e **Cloudinary / ImgBB** exige URLs de callback e escopos exatos.

Entregamos um Manual de Credenciais bilíngue (`en` + `pt-BR`) integrado nas duas pontas:

- **Aldeon Web (`aldeon.app/postshub/guide`):** Manual público indexado no `sitemap.xml` com busca, filtros por rede, cópia em 1 clique de Redirect URIs e escopos, comandos Desktop (`uv run posthub serve` / `connect` / `doctor`), ciclo de expiração de tokens e troubleshooting HTTP (`401`, `403`, `415`, `426`, `9007`, guardas ASCII do Substack), além de painéis expansíveis `InstructionPanel` nas 5 abas de Settings.
- **PostHub Mobile (`/credentials-manual`):** Tela em stack (`card`) com cópia via `expo-clipboard` + resposta háptica, links diretos aos portais de desenvolvedor e guia expansível **"Como obter credenciais"** dentro do `ChannelConfigModal` — validado por **52/52 testes unitários** no Mobile e **211/211 testes + 234 renders SSR + 24/24 checks SEO** na Web.
