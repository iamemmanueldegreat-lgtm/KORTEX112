# Kortex AI — EdTech Mobile App

> **Your Syllabus, Supercharged.** AI-powered textbook explainer for students with a class-rep admin portal.

Built with **Expo + React Native**, connected to **Supabase**.

---

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (for testing)

### 1. Install dependencies

```bash
cd kortex-ai
npm install
```

### 2. Start the development server

```bash
npx expo start
```

Scan the QR code with **Expo Go** (Android) or the **Camera app** (iOS).

---

## App Structure

```
kortex-ai/
├── app/                      # All screens (Expo Router file-based)
│   ├── _layout.tsx           # Root layout — auth check & role redirect
│   ├── index.tsx             # Splash screen
│   ├── onboarding.tsx        # 3-slide onboarding flow
│   ├── auth/
│   │   ├── login.tsx         # Login (Supabase auth)
│   │   └── signup.tsx        # Signup with role selection
│   ├── (tabs)/               # Student tab navigator
│   │   ├── forge.tsx         # Dashboard
│   │   ├── pulse.tsx         # Course library
│   │   ├── growth.tsx        # Analytics (v2)
│   │   └── elite.tsx         # Profile + logout
│   ├── tutor/
│   │   └── [materialId].tsx  # AI Tutor chat
│   ├── quiz/
│   │   └── [courseId].tsx    # Interactive quiz
│   └── admin/                # Class Rep portal (role-guarded)
│       ├── (tabs)/
│       │   ├── overview.tsx  # Admin dashboard
│       │   ├── uploads.tsx   # Upload textbooks
│       │   ├── students.tsx  # Student roster (v2)
│       │   └── settings.tsx  # Admin settings (v2)
├── components/               # Shared components
├── constants/colors.ts       # Design tokens (colors, fonts, spacing)
├── lib/
│   ├── supabase.ts           # Supabase client
│   └── ai.ts                 # Mocked AI (OpenAI slot ready)
├── store/
│   ├── authStore.ts          # Zustand auth state
│   └── chatStore.ts          # Zustand chat/AI state
└── assets/                   # App icons & splash (add your own)
```

---

## User Roles

| Role | Access | Entry Point |
|------|--------|-------------|
| `student` | Tabs: Forge, Pulse, Growth, Elite | `/(tabs)/forge` |
| `class_rep` | Admin: Overview, Uploads, Students, Settings | `/admin/(tabs)/overview` |

Role is set at **signup** and stored in the `profiles` table.

---

## AI Tutor

Currently using a **mocked AI** with realistic delays.

To enable real OpenAI responses:

1. Get an API key from [platform.openai.com](https://platform.openai.com)
2. Create a `.env` file:
   ```
   EXPO_PUBLIC_OPENAI_KEY=sk-...
   ```
3. Uncomment the OpenAI code in `lib/ai.ts`

---

## Supabase

**Project:** `kpgcdfkorpixptkkmrol`  
**Tables:**
- `profiles` — user accounts + role
- `courses` — course catalogue
- `materials` — uploaded textbooks (class reps)
- `chat_sessions` — AI tutor conversations
- `user_progress` — student progress + streaks

**Storage:** `materials` bucket (PDF/DOCX/PPTX, max 25MB)

---

## Building for Production

### Android APK

```bash
npx eas build --platform android --profile preview
```

### iOS (requires Apple Developer account)

```bash
npx eas build --platform ios --profile preview
```

Install EAS CLI first: `npm install -g eas-cli`  
Then: `eas login` and `eas build:configure`

---

## Design System

All design tokens are in `constants/colors.ts`:

| Token | Value | Usage |
|-------|-------|-------|
| `primary` | `#D4FF00` | CTAs, active states, highlights |
| `background` | `#050505` | All screen backgrounds |
| `secondary` | `#9093ff` | Admin accent, secondary info |

Font stack: **Plus Jakarta Sans** (headings) · **Inter** (body) · **Space Grotesk** (labels)

---

## Screens

| Screen | Route | Description |
|--------|-------|-------------|
| Splash | `/` | Animated brand intro |
| Onboarding | `/onboarding` | 3-slide feature intro |
| Login | `/auth/login` | Email + password auth |
| Signup | `/auth/signup` | Register + role select |
| Dashboard | `/(tabs)/forge` | Active course, stats, recommendations |
| Library | `/(tabs)/pulse` | Search + filter course catalogue |
| AI Tutor | `/tutor/[id]` | Chat with AI about materials |
| Quiz | `/quiz/[id]` | AI-generated quiz with haptics |
| Admin Home | `/admin/(tabs)/overview` | Class cards, AI feed, metrics |
| Upload | `/admin/(tabs)/uploads` | Upload PDFs to Supabase Storage |
