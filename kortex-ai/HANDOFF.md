# Kortex AI Handoff Document

## 1. High-Level Goal
**Kortex AI** is an EdTech mobile application designed to act as an AI-powered textbook explainer. It serves two primary user roles:
- **Students**: Access to a course library, analytics, and an AI tutor to chat and quiz them about imported materials.
- **Class Representatives (Admins)**: A dedicated portal to manage student rosters, monitor metrics, and upload textbook materials to the cloud.
The app aims to deliver a hyper-personalized, fast, and modern mobile learning environment.

## 2. What We Just Finished Building
- **Core Scaffolding & Setup**: Initialized a React Native mobile project utilizing Expo and Expo Router for modern file-based navigation. Let the web and Expo Go servers fly.
- **Routing & Navigation**: Created the route architecture explicitly separating student views (`app/(tabs)`) from admin views (`app/admin/(tabs)`), fully wrapped in role-agnostic authentication layouts.
- **UI/UX Foundations**: Set up a robust design system with tailored tokens (`constants/colors.ts`) utilizing a hyper-modern aesthetic. Integrated Splash and Onboarding screens.
- **Authentication Shell**: Established the core login (`app/auth/login.tsx`) and signup structures complete with role selection dropdowns.
- **State Management & Database Structure**: Configured Zustand stores (`store/authStore.ts`, `store/chatStore.ts`) along with the crucial initialization of the **Supabase** client SDK (`lib/supabase.ts`) to manage our backend needs.

## 3. Immediate Next Steps / Active Bugs
- **AI Integration Hookup**: The AI processing in `lib/ai.ts` is temporarily utilizing mock functions. The key next move is supplying the OpenAI API keys to connect the mocked streams to actual LLMs.
- **Validate Authentication Flow**: Tie the form logic inside `app/auth/login.tsx` and `signup.tsx` directly to the `supabase.auth` APIs and guarantee that initial `profiles` records containing user roles get properly populated in the Supabase DB upon a successful registration.
- **Finalize Document Uploads**: Complete the form interactions inside `/admin/(tabs)/uploads.tsx` to handle PDF/DOCX drops directly to the Supabase `materials` bucket.
- **Device Checks**: Test out haptics and touch areas thoroughly on physical hardware using Expo Go.

## 4. Key Architectural Decisions & File Structures
- **Expo Router (`app/`)**: File-based routing scheme that ensures deep-linking capability and cleanly separates authentication flow paths from core application tabs.
- **Backend as a Service**: **Supabase** is our source of truth. We rely on it for Authentication, PostgreSQL Database operations (`profiles`, `courses`, `materials`, `chat_sessions`, `user_progress`), and Blob Storage (`materials` bucket).
- **Zustand (`store/`)**: Chosen over heavier alternatives like Redux for performant, boilerplate-free cross-screen reactive state.
- **Mock First**: Data access layers (like `lib/ai.ts`) use mock structures by design that return the exact interfaces the real endpoints will use, allowing front-end UX work to remain highly decoupled from back-end latency points.
