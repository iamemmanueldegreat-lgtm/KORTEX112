# AGENTS.md — Kortex AI

## Project Overview

Kortex AI is an **Expo + React Native** mobile app (iOS/Android/Web) built with TypeScript. It provides an AI-powered tutoring experience where students interact with course materials via chat, quizzes, and dashboards. Class reps manage courses through an admin panel.

**Root**: `kortex-ai/` — run all commands from this directory.

## Commands

```bash
npm run start        # Start Expo dev server (scan QR or press 'a'/'i')
npm run android      # Run on Android emulator/device
npm run ios          # Run on iOS simulator
npm run web          # Run in browser (Metro bundler)
```

**Testing**: No test framework is configured. To add tests, use Jest + React Native Testing Library. No linting or formatting tools (ESLint, Prettier) are currently set up.

**Type checking**: `npx tsc --noEmit` — strict mode is enabled in tsconfig.json.

## Architecture

```
kortex-ai/
  app/                  # Expo Router file-based routing
    _layout.tsx         # Root layout: auth guard, redirect logic
    index.tsx           # Splash/landing screen
    onboarding.tsx      # Onboarding flow
    (tabs)/             # Tab group (forge, pulse, growth, elite)
    auth/               # login.tsx, signup.tsx
    tutor/[materialId].tsx  # AI tutor chat screen
    quiz/[courseId].tsx     # Quiz screen
    admin/              # Class rep admin panel
  store/                # Zustand stores (authStore, chatStore)
  lib/                  # supabase.ts, ai.ts
  constants/            # colors.ts (COLORS, FONTS, SPACING, RADIUS)
  assets/               # Images, fonts
```

## Code Style Guidelines

### Imports
- Use **path aliases** with `@/` prefix (e.g., `import { COLORS } from '@/constants/colors'`).
- Group imports: React/hooks first, then libraries, then local `@/` imports.
- Use `import type` for type-only imports (e.g., `import type { User, Session } from '@supabase/supabase-js'`).

### TypeScript
- **Strict mode** is enabled (`"strict": true` in tsconfig.json).
- Define interfaces for component props, store state, and API responses.
- Use `as const` for constant objects (see `constants/colors.ts`).
- Avoid `any`; use proper types. Catch blocks may use `e: any` as a pragmatic exception.

### Naming Conventions
- **Components**: PascalCase (`ForgeDashboard`, `RecommendationCard`).
- **Functions/variables**: camelCase (`fetchDashboardData`, `handleLogin`).
- **Constants**: UPPER_SNAKE_CASE (`SLIDES`, `RECOMMENDED`, `TABS`).
- **Types/Interfaces**: PascalCase, prefixed with interface for objects (`interface Course`, `interface AuthState`).
- **Store hooks**: `useXxxStore` pattern (`useAuthStore`, `useChatStore`).

### Components
- Use `export default function ComponentName()` for page/screen components.
- Use `React.memo()` for pure sub-components that receive stable props (e.g., `RecommendationCard`).
- Set `displayName` on memoized components: `ComponentName.displayName = 'ComponentName'`.
- Extract `keyExtractor` and render functions as module-level constants when used with FlatList.

### Styling
- Use `StyleSheet.create()` for all styles.
- Reference design tokens from `@/constants/colors` (`COLORS`, `SPACING`, `RADIUS`).
- Dark theme only — background is `#050505`.
- Inline dynamic styles via array syntax: `style={[styles.base, isActive && styles.active]}`.
- Minimum touch targets: 44px (iOS), 48px (Android). Use `minHeight: 56` for buttons.

### Error Handling
- API calls wrap in `try/catch/finally` with fallback/mock data on failure.
- Auth functions return `{ error: string | null }` pattern.
- Use `Alert.alert()` for user-facing errors in screen components.
- Silent catches with comments are acceptable for non-critical failures (e.g., session check).

### State Management (Zustand)
- Define store interface with state fields + action methods.
- Use `create<AuthState>((set, get) => ({ ... }))` pattern.
- Async actions set `loading: true` before and `loading: false` in `finally`.
- Use `get()` to read current state inside actions (e.g., `get().messages`).

### Navigation (Expo Router)
- Use `router.push()` for forward navigation, `router.replace()` for redirects.
- Auth guard in `_layout.tsx` handles routing after initialization.
- Tab routes defined in `(tabs)/_layout.tsx` with custom tab bar.

### Accessibility
- All interactive elements must have `accessibilityLabel` and `accessibilityRole`.
- Use `hitSlop={8}` or `hitSlop={16}` on small touch targets.
- Use `Pressable` with `({ pressed }) => ...` for press feedback.

### Misc
- No emojis in code or UI text.
- Use `Platform.OS` checks for platform-specific behavior (e.g., haptics iOS-only).
- `expo-haptics` for tactile feedback on tab switches (iOS only).
