import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/colors';
import { useAuthStore } from '@/store/authStore';
import { router } from 'expo-router';

export default function AdminSettingsScreen() {
  const { profile, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    router.replace('/auth/login');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.content}>
        <View style={styles.avatarBox}>
          <MaterialIcons name="admin-panel-settings" size={48} color={COLORS.primary} />
        </View>
        <Text style={styles.name}>{profile?.full_name ?? 'Class Rep'}</Text>
        <View style={styles.roleBadge}><Text style={styles.roleText}>CLASS REPRESENTATIVE</Text></View>
        <Text style={styles.subtitle}>Full admin settings and configuration coming in v2.</Text>
        <View style={styles.badge}><Text style={styles.badgeText}>COMING SOON — V2</Text></View>
        <Pressable onPress={handleLogout} style={({ pressed }) => [styles.logoutButton, pressed && { opacity: 0.8 }]} accessibilityLabel="Log out" accessibilityRole="button">
          <MaterialIcons name="logout" size={18} color={COLORS.error} />
          <Text style={styles.logoutText}>LOG OUT</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40, gap: 16 },
  avatarBox: { width: 96, height: 96, borderRadius: 48, backgroundColor: `${COLORS.primary}10`, borderWidth: 2, borderColor: `${COLORS.primary}30`, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  name: { fontSize: 24, fontWeight: '900', letterSpacing: -0.5, color: COLORS.onSurface },
  roleBadge: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, backgroundColor: `${COLORS.primary}15`, borderWidth: 1, borderColor: `${COLORS.primary}30` },
  roleText: { fontSize: 10, fontWeight: '700', letterSpacing: 2, color: COLORS.primary, textTransform: 'uppercase' },
  subtitle: { fontSize: 14, color: COLORS.onSurfaceVariant, textAlign: 'center', lineHeight: 22 },
  badge: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: `${COLORS.outlineVariant}40`, backgroundColor: COLORS.surfaceContainerHigh },
  badgeText: { fontSize: 10, fontWeight: '700', letterSpacing: 2, color: COLORS.onSurfaceVariant, textTransform: 'uppercase' },
  logoutButton: { marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 12, borderWidth: 1, borderColor: `${COLORS.error}30`, backgroundColor: `${COLORS.error}10`, minHeight: 48 },
  logoutText: { fontSize: 13, fontWeight: '700', letterSpacing: 2, color: COLORS.error, textTransform: 'uppercase' },
});
