import { useEffect } from 'react';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useAuthStore } from '@/store/authStore';

SplashScreen.preventAutoHideAsync().catch(() => {
  // Ignore errors on Expo Go or unsupported environments
});

export default function RootLayout() {
  const { initialize, initialized, session, role, needsOnboarding } = useAuthStore();

  useEffect(() => {
    initialize().then(() => {
      SplashScreen.hideAsync().catch(() => {});
    });
  }, []);

  useEffect(() => {
    if (!initialized) return;

    if (!session) {
      router.replace('/auth/login');
    } else if (needsOnboarding) {
      router.replace('/onboarding');
    } else if (role === 'class_rep') {
      router.replace('/admin');
    } else {
      router.replace('/(tabs)/forge');
    }
  }, [initialized, session, role, needsOnboarding]);

  return (
    <>
      <StatusBar style="light" backgroundColor="#050505" />
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="auth/login" />
        <Stack.Screen name="auth/signup" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="tutor/[materialId]"
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="material/[materialId]"
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="quiz/[courseId]"
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen name="admin" />
        <Stack.Screen name="elite" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="growth" options={{ animation: 'slide_from_right' }} />
      </Stack>
    </>
  );
}
