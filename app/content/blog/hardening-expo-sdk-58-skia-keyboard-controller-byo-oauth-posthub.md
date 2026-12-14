---
title: "Hardening Expo SDK 58 Mobile UI & BYO OAuth: Fixing Skia Crashes, Modal KeyboardProvider Isolation, and Self-Serve Credentials"
slug: "hardening-expo-sdk-58-skia-keyboard-controller-byo-oauth-posthub"
description: "Deep dive into eliminating silent Skia/Reanimated crashes, react-native-keyboard-controller modal freezes, tab-bar overlaps, and BYO OAuth callback breaks in PostHub Mobile (Expo SDK 58) with bilingual setup manuals."
date: "2026-12-14"
tags: ["React Native", "Expo", "Mobile", "Skia", "OAuth", "PostHub", "Local-First"]
lang: "en"
author: "Célio Vieira"
tldr:
  - "Mounting Skia CoverStudioModal unconditionally runs matchFont on startup even when closed; conditional rendering plus try/catch font fallback eliminates silent crashes."
  - "React Native Modal windows detach from root KeyboardProvider, freezing KeyboardAwareScrollView and KeyboardToolbar; modals require KeyboardAvoidingView with safe-area insets while tab screens need overflow: hidden."
  - "Mobile BYO OAuth without a backend relay works reliably via a pure client-side HTTPS callback trampoline (https://aldeon.app/postshub/oauth/callback + m. state prefix -> posthub://oauth-callback) and SecureStore persistence."
  - "Pairing a bilingual public manual (/postshub/guide on Web, presentation: 'card' /credentials-manual on Mobile) with inline channel guides eliminates setup guesswork without adding server secrets."
---

## 1. Why Native Crashes and Layout Overlaps Hide Until Real Devices

TypeScript strict mode and unit tests validate business logic, but they rarely catch native rendering traps across **Expo SDK 58** (`react-native 0.88.1`), **Reanimated 4 worklets**, **Skia Canvas**, and **Android Edge-to-Edge** keyboards. During a full screen-by-screen audit of **PostHub Mobile** (`Celio1878/posts-mobile`)—covering the animated splash screen, all five tabs (`dashboard`, `compose`, `queue`, `history`, `settings`), and every sheet or modal—we uncovered a set of subtle layout overlaps, worklet regressions, and zero-cloud BYO OAuth gaps that only surface under real device interactions.

---

## 2. Eliminating Silent Startup, Splash, and Skia Canvas Crashes

Three runtime crash patterns stood out across startup and visual editing:

1. **Unmounted Skia `matchFont` Execution:** `CoverStudioModal` previously stayed mounted inside the Compose screen with `visible={coverStudioVisible}`. Because React Native still executes the component body when `Modal` `visible` is `false`, `matchFont()` ran eagerly on tab mount—and if system font matching failed on a device, it crashed the entire Compose tab before the user ever opened Cover Studio. Returning `null` early when `!visible`, mounting `{coverStudioVisible && <CoverStudioModal ... />}`, and wrapping `safeMatchFont` in a `try/catch` eliminated the startup crash.
2. **Unsupported CSS Blur & Deprecated `runOnJS` in Splash:** `AnimatedSplashScreen` used `filter: 'blur(35px)'` (ignored or throwing on native views) and deprecated `runOnJS` imports alongside module-level `Dimensions.get('window')`. Replacing the CSS blur with layered concentric opacity circles, switching to `scheduleOnRN` from `react-native-worklets`, adopting `useWindowDimensions()`, and adding a deterministic JS fallback dismiss timer ensured the splash screen can never freeze on startup.
3. **Skia `16:9` Cover Text Overlap:** Using a fixed `26px` headline font on a dynamically scaled `16:9` Skia canvas caused long titles to collide with the subtitle and footer badge. Bounding headlines (`fontSize: 18`, `lineHeight: 23`, max 3 lines at `y = 70`) and anchoring the footer at `previewHeight - 16` keeps all aspect ratios (`16:9`, `1:1`, `4:5`) crisp across screen widths.

---

## 3. Solving `KeyboardProvider` Isolation, Modal Scrolls, and Tab-Bar Overlaps

`react-native-keyboard-controller` transforms form ergonomics on Edge-to-Edge Android and iOS, but two boundary rules are easy to violate:

- **RN `Modal` Creates a Separate Native Root:** Mounting `KeyboardAwareScrollView` or `AppKeyboardToolbar` inside React Native's native `Modal` (`EditPostModal`, `CoverStudioModal`) runs outside the root `KeyboardProvider` context, causing frozen scroll views or misaligned inputs. Inside native modals, standard `KeyboardAvoidingView` paired with `useSafeAreaInsets().bottom` footer clearance restores smooth scrolling and visible Save/Cancel actions on both iOS and Android.
- **`overflow: 'hidden'` on Tab Screens With `AppKeyboardToolbar`:** When `AppKeyboardToolbar` is closed, it translates off-screen; without `overflow: 'hidden'` on the screen container (`compose.tsx`, `settings.tsx`) and opaque `opacity="FF"` styling, the toolbar bleeds over the bottom tab bar.
- **Android Nested Touchables & Stacked `formSheet` Modals:** In `NotificationsModal`, wrapping a `FlatList` inside `TouchableWithoutFeedback` swallowed Android scroll gestures—moving the backdrop to a sibling `Pressable` (`StyleSheet.absoluteFill`) fixed scrolling immediately. Similarly, opening the Mobile Credentials Manual from inside the `formSheet` channel config modal used `presentation: 'card'` in `_layout.tsx` instead of stacking two `formSheet` presentations on iOS.

```tsx
// Clean modal scroll + backdrop separation without swallowing Android FlatList gestures
<Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
  <View style={styles.overlay}>
    <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
    <View style={styles.sheet}>
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle} numberOfLines={1}>Notifications</Text>
        <TouchableOpacity onPress={onMarkAllRead}>
          <Text style={styles.markAllText}>Mark all read</Text>
        </TouchableOpacity>
      </View>
      <FlatList data={items} renderItem={renderItem} />
    </View>
  </View>
</Modal>
```

We also moved `history.tsx` pagination state synchronization out of React Query's `queryFn` into a `useEffect`, eliminated a collapsed nested `TouchableOpacity` inside `dashboard.tsx`'s 2×2 `MetricCard` grid, and switched tab filter bars and action rows (`PostCard`, `queue.tsx`, `models.tsx`) to horizontal scroll or `flexWrap: 'wrap'` so localized PT-BR labels never clip or overlap.

---

## 4. Zero-Cloud Mobile BYO OAuth Without a Backend Relay

Social OAuth providers (LinkedIn and X) reject custom URL schemes (`posthub://`) in developer portal redirect allowlists, requiring `https://` callbacks. Because PostHub v2 is **100% zero-cloud** (zero Vercel API routes, zero backend token relays), Mobile BYO OAuth routes through a pure client-side HTTPS callback trampoline:

```text
Mobile App (startByoPkceOAuth, state = "m.<nonce>")
  └─> Opens Provider OAuth (redirect_uri = "https://aldeon.app/postshub/oauth/callback")
        └─> Provider redirects with ?code=...&state=m.<nonce>
              └─> Pure client-side OAuthCallback.tsx inspects "m." prefix
                    └─> Bounces immediately to posthub://oauth-callback?code=...&state=m.<nonce>
                          └─> Mobile exchanges PKCE verifier directly with provider & saves to SecureStore
```

Fixing two subtle bugs made this flow rock-solid: `ApiService` now persists user-entered BYO Client/App IDs and Secrets inside `CredentialStore` (`expo-secure-store`), forwards `redirectUri` consistently, surfaces both `res.message` and `res.reason` on errors, and uses a `hydratedSettingsRef` guard in `ChannelConfigModal` so async settings hydration never overwrites keys mid-edit.

---

## 5. Self-Serve Bilingual Credentials Manuals (Web + Mobile)

Even with clean OAuth flows, obtaining developer credentials across **LinkedIn**, **X (OAuth 2.0 PKCE and OAuth 1.0a)**, **Meta (Facebook Page + Instagram Business + permanent Page token upgrade)**, **Substack (`substack.sid` / Copy-as-cURL + email toggle)**, and **Cloudinary / ImgBB** is error-prone without exact scopes and redirect URIs.

We shipped a unified bilingual (`en` + `pt-BR`) Credentials Manual across both surfaces:

- **Aldeon Web (`aldeon.app/postshub/guide`):** Public SEO-indexed manual in `sitemap.xml` with search, platform filters, one-click Copy buttons for exact Redirect URIs and scopes, Desktop CLI (`uv run posthub serve` / `connect` / `doctor`), token expiration lifecycle, and HTTP error troubleshooting (`401`, `403`, `415`, `426`, `9007`, Substack ASCII guards), plus expandable inline `InstructionPanel` cards inside all five Settings tabs.
- **PostHub Mobile (`/credentials-manual`):** Full-screen `card` route with `expo-clipboard` copy + haptics, developer portal links, and an inline collapsible **"How to get credentials"** guide inside `ChannelConfigModal` — verified by **52/52 unit tests** on Mobile and **211/211 tests + 234 SSR renders + 24/24 SEO checks** on Web.
