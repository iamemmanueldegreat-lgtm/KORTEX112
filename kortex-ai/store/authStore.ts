import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { User, Session } from '@supabase/supabase-js';

export type UserRole = 'student' | 'class_rep';

export type UserLevel = '100L' | '200L' | '300L' | '400L' | '500L' | '600L' | 'ND1' | 'ND2' | 'HND1' | 'HND2';

export const USER_LEVELS: UserLevel[] = ['100L', '200L', '300L', '400L', '500L', '600L', 'ND1', 'ND2', 'HND1', 'HND2'];

export const NIGERIAN_UNIVERSITIES = [
  'University of Lagos (UNILAG)',
  'University of Ibadan (UI)',
  'Obafemi Awolowo University (OAU)',
  'University of Nigeria, Nsukka (UNN)',
  'Ahmadu Bello University (ABU)',
  'University of Benin (UNIBEN)',
  'University of Ilorin (UNILORIN)',
  'Lagos State University (LASU)',
  'Covenant University',
  'Babcock University',
  'Federal University of Technology, Akure (FUTA)',
  'Federal University of Technology, Minna (FUTMINNA)',
  'Federal University of Technology, Owerri (FUTO)',
  'Nnamdi Azikiwe University (UNIZIK)',
  'University of Port Harcourt (UNIPORT)',
  'University of Jos (UNIJOS)',
  'University of Calabar (UNICAL)',
  'University of Abuja',
  'Bayero University Kano (BUK)',
  'Usmanu Danfodiyo University (UDUS)',
  'Delta State University (DELSU)',
  'Rivers State University (RSU)',
  'Ambrose Alli University (AAU)',
  'Olabisi Onabanjo University (OOU)',
  'Tai Solarin University of Education (TASUED)',
  'Adekunle Ajasin University (AAUA)',
  'Ladoke Akintola University of Technology (LAUTECH)',
  'Michael Okpara University of Agriculture (MOUAU)',
  'Federal University, Ndufu-Alike (FUNAI)',
  'Yaba College of Technology (YABATECH)',
  'Lagos State Polytechnic (LASPOTECH)',
  'The Polytechnic, Ibadan',
  'Auchi Polytechnic',
  'Rufus Giwa Polytechnic',
  'Moshood Abiola Polytechnic (MAPOLY)',
  'Federal Polytechnic, Ilaro',
  'Federal Polytechnic, Oko',
  'Federal Polytechnic, Offa',
  'Federal Polytechnic, Bauchi',
  'Federal Polytechnic, Mubi',
  'Kaduna Polytechnic',
  'Hussaini Adamu Federal Polytechnic, Kazaure',
] as const;

interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  state: string;
  school: string;
  department: string;
  level: UserLevel;
}

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  role: UserRole | null;
  loading: boolean;
  initialized: boolean;
  needsOnboarding: boolean;

  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<{ error: string | null }>;
  signup: (
    email: string,
    password: string,
    fullName: string,
    role: UserRole,
    state: string,
    school: string,
    department: string,
    level: UserLevel
  ) => Promise<{ error: string | null }>;
  logout: () => Promise<void>;
  setProfile: (profile: Profile) => void;
  completeOnboarding: () => void;
}

async function fetchProfile(userId: string): Promise<Profile | null> {
  try {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    return data;
  } catch {
    return null;
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  session: null,
  profile: null,
  role: null,
  loading: false,
  initialized: false,
  needsOnboarding: false,

  initialize: async () => {
    try {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        const profile = await fetchProfile(data.session.user.id);
        set({
          user: data.session.user,
          session: data.session,
          profile,
          role: profile?.role ?? 'student',
        });
      }
    } catch {
      // Session not found — stay unauthenticated
    } finally {
      set({ initialized: true });
    }

    // Listen for auth state changes (token refresh, sign out, etc.)
    supabase.auth.onAuthStateChange(async (_event, newSession) => {
      if (newSession) {
        const profile = await fetchProfile(newSession.user.id);
        set({
          user: newSession.user,
          session: newSession,
          profile,
          role: profile?.role ?? 'student',
        });
      } else {
        set({ user: null, session: null, profile: null, role: null });
      }
    });
  },

  login: async (email, password) => {
    set({ loading: true });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { error: error.message };

      const profile = await fetchProfile(data.user.id);
      set({
        user: data.user,
        session: data.session,
        profile,
        role: profile?.role ?? 'student',
      });
      return { error: null };
    } catch (e: any) {
      return { error: e.message };
    } finally {
      set({ loading: false });
    }
  },

  signup: async (email, password, fullName, role, state, school, department, level) => {
    set({ loading: true });
    try {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) return { error: error.message };
      if (!data.user) return { error: 'Signup failed. Please try again.' };

      const { error: profileError } = await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: fullName,
        role,
        state,
        school,
        department,
        level,
      });

      if (profileError) return { error: profileError.message };

      const profile: Profile = { id: data.user.id, full_name: fullName, role, state, school, department, level };
      set({ user: data.user, session: data.session, profile, role, needsOnboarding: true });
      return { error: null };
    } catch (e: any) {
      return { error: e.message };
    } finally {
      set({ loading: false });
    }
  },

  logout: async () => {
    await supabase.auth.signOut();
    set({ user: null, session: null, profile: null, role: null });
  },

  setProfile: (profile) => set({ profile, role: profile.role }),
  completeOnboarding: () => set({ needsOnboarding: false }),
}));
