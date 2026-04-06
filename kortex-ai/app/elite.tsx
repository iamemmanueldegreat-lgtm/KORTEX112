import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Dimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, RADIUS } from '@/constants/colors';
import { useAuthStore } from '@/store/authStore';
import { router } from 'expo-router';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const STUDY_DAYS = [
  { day: 'Mon', height: 48, active: false },
  { day: 'Tue', height: 64, active: false },
  { day: 'Wed', height: 32, active: false },
  { day: 'Thu', height: 80, active: false },
  { day: 'Fri', height: 56, active: false },
  { day: 'Sat', height: 40, active: false },
  { day: 'Sun', height: 96, active: true },
];

const SKILL_TAGS = [
  { label: 'Logic Flow', color: COLORS.secondary },
  { label: 'Quant Analysis', color: COLORS.secondary },
  { label: 'AI Ethics', color: COLORS.secondary },
];

const SETTINGS_ITEMS = [
  { icon: 'account-circle' as const, label: 'Personal Intel', color: COLORS.secondary },
  { icon: 'notifications' as const, label: 'Signal Matrix', color: COLORS.secondary },
  { icon: 'shield' as const, label: 'Neural Privacy', color: COLORS.secondary },
];

export default function EliteScreen() {
  const { profile, logout } = useAuthStore();
  const firstName = profile?.full_name?.split(' ')[0] ?? 'Scholar';
  const displayName = profile?.full_name?.toUpperCase() ?? 'SCHOLAR';

  const handleLogout = async () => {
    await logout();
    router.replace('/auth/login');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerAvatar}>
            <MaterialIcons name="person" size={20} color={COLORS.onSurfaceVariant} />
          </View>
          <Text style={styles.headerBrand}>KORTEX AI</Text>
        </View>
        <Pressable style={styles.headerAction} hitSlop={8} accessibilityLabel="Actions">
          <MaterialIcons name="bolt" size={22} color={COLORS.primary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Profile Hero */}
        <View style={styles.heroSection}>
          <View style={styles.tierBadge}>
            <Text style={styles.tierBadgeText}>Academic Tier</Text>
          </View>
          <Text style={styles.profileName}>
            {firstName} <Text style={styles.nameAccent}>VANGUARD</Text>
          </Text>
        </View>

        {/* Bento Grid */}
        <View style={styles.bentoGrid}>
          {/* Elite Status Card */}
          <View style={styles.eliteCard}>
            <View style={styles.eliteCardGlow} />
            <View style={styles.eliteCardContent}>
              <View style={styles.eliteCardTop}>
                <View style={styles.eliteIconBox}>
                  <MaterialIcons name="workspace-premium" size={24} color={COLORS.primary} />
                </View>
                <Text style={styles.eliteCardLabel}>Current Status</Text>
              </View>
              <Text style={styles.eliteCardTitle}>Elite</Text>
              <Text style={styles.eliteCardDesc}>Top 2% of Global Cognition Performers.</Text>
            </View>
          </View>

          {/* Study Streak Card */}
          <View style={styles.streakCard}>
            <View style={styles.streakHeader}>
              <Text style={styles.streakLabel}>Study Momentum</Text>
              <Text style={styles.streakDays}>7 DAYS</Text>
            </View>
            <View style={styles.streakBars}>
              {STUDY_DAYS.map((d) => (
                <View
                  key={d.day}
                  style={[
                    styles.streakBar,
                    { height: d.height },
                    d.active && styles.streakBarActive,
                  ]}
                />
              ))}
            </View>
            <Text style={styles.streakFooter}>Kinetic Consistency Maintained</Text>
          </View>
        </View>

        {/* Growth Node — accessible from Elite */}
        <Pressable
          onPress={() => router.push('/growth')}
          style={({ pressed }) => [styles.growthNodeCard, pressed && { opacity: 0.85 }]}
          accessibilityLabel="View Growth Analytics"
          accessibilityRole="button"
        >
          <View style={styles.growthNodeHeader}>
            <MaterialIcons name="trending-up" size={18} color={COLORS.secondary} />
            <Text style={styles.growthNodeLabel}>Skill Synthesis</Text>
          </View>
          <View style={styles.growthTags}>
            {SKILL_TAGS.map((tag) => (
              <View
                key={tag.label}
                style={[styles.growthTag, { backgroundColor: `${COLORS.secondary}20` }]}
              >
                <Text style={[styles.growthTagText, { color: tag.color }]}>{tag.label}</Text>
              </View>
            ))}
          </View>
          <View style={styles.growthNodeArrow}>
            <Text style={styles.growthNodeArrowText}>VIEW GROWTH</Text>
            <MaterialIcons name="arrow-forward" size={16} color={COLORS.secondary} />
          </View>
        </Pressable>

        {/* Refer Card */}
        <View style={styles.referCard}>
          <View style={styles.referContent}>
            <View style={styles.referText}>
              <Text style={styles.referTitle}>Expand the Collective</Text>
              <Text style={styles.referDesc}>
                Refer a classmate to Kortex AI. Upon activation, both accounts receive 30 days of Advanced Neural Processing.
              </Text>
              <Pressable
                style={({ pressed }) => [styles.referButton, pressed && { opacity: 0.85 }]}
                accessibilityLabel="Generate referral link"
              >
                <Text style={styles.referButtonText}>GENERATE LINK</Text>
              </Pressable>
            </View>
            <View style={styles.referImagePlaceholder}>
              <MaterialIcons name="group-add" size={40} color={`${COLORS.primary}40`} />
            </View>
          </View>
        </View>

        {/* Settings */}
        <View style={styles.settingsCard}>
          <Text style={styles.settingsLabel}>Core Configurations</Text>
          {SETTINGS_ITEMS.map((item, i) => (
            <Pressable
              key={item.label}
              style={[styles.settingsItem, i > 0 && styles.settingsItemBorder]}
              accessibilityLabel={item.label}
            >
              <View style={styles.settingsItemLeft}>
                <MaterialIcons name={item.icon} size={20} color={COLORS.secondary} />
                <Text style={styles.settingsItemText}>{item.label}</Text>
              </View>
              <MaterialIcons name="chevron-right" size={18} color={COLORS.onSurfaceVariant} />
            </Pressable>
          ))}
          <Pressable
            onPress={handleLogout}
            style={[styles.settingsItem, styles.logoutItem]}
            accessibilityLabel="Log out"
          >
            <View style={styles.settingsItemLeft}>
              <MaterialIcons name="logout" size={20} color={COLORS.error} />
              <Text style={styles.logoutText}>Terminate Session</Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    height: 64,
    borderBottomWidth: 1,
    borderBottomColor: `${COLORS.outlineVariant}15`,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: `${COLORS.primary}30`,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerHigh,
    overflow: 'hidden',
  },
  headerBrand: { fontSize: 18, fontWeight: '900', letterSpacing: -0.5, color: COLORS.primary, textTransform: 'uppercase', fontStyle: 'italic' },
  headerAction: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 100, gap: 20 },

  // Hero
  heroSection: { gap: 8, marginBottom: 8 },
  tierBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: `${COLORS.secondary}20`,
    borderWidth: 1,
    borderColor: `${COLORS.secondary}30`,
  },
  tierBadgeText: { fontSize: 9, fontWeight: '700', letterSpacing: 2, color: COLORS.secondary, textTransform: 'uppercase' },
  profileName: { fontSize: 36, fontWeight: '900', letterSpacing: -1.5, color: COLORS.onSurface },
  nameAccent: { color: COLORS.primary },

  // Bento Grid
  bentoGrid: { gap: 12 },
  eliteCard: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.lg,
    padding: 24,
    overflow: 'hidden',
    minHeight: 140,
    justifyContent: 'flex-end',
  },
  eliteCardGlow: {
    position: 'absolute',
    top: -30,
    right: -30,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.primary,
    opacity: 0.05,
  },
  eliteCardContent: { gap: 8 },
  eliteCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eliteIconBox: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceContainerHighest,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eliteCardLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 2, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' },
  eliteCardTitle: { fontSize: 28, fontWeight: '900', letterSpacing: -1, color: COLORS.onSurface },
  eliteCardDesc: { fontSize: 13, color: COLORS.onSurfaceVariant, lineHeight: 18 },

  // Streak
  streakCard: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.lg,
    padding: 24,
    gap: 16,
  },
  streakHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  streakLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 2, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' },
  streakDays: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  streakBars: { flexDirection: 'row', alignItems: 'flex-end', height: 96, gap: 6 },
  streakBar: {
    flex: 1,
    backgroundColor: COLORS.surfaceContainerHighest,
    borderRadius: 2,
  },
  streakBarActive: {
    backgroundColor: COLORS.primary,
  },
  streakFooter: { fontSize: 9, fontWeight: '700', letterSpacing: 2, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', textAlign: 'center' },

  // Growth Node
  growthNodeCard: {
    backgroundColor: `${COLORS.secondary}15`,
    borderRadius: RADIUS.lg,
    padding: 20,
    borderWidth: 1,
    borderColor: `${COLORS.secondary}20`,
    gap: 14,
  },
  growthNodeHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  growthNodeLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 2, color: COLORS.secondary, textTransform: 'uppercase' },
  growthTags: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  growthTag: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.full },
  growthTagText: { fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  growthNodeArrow: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-end' },
  growthNodeArrowText: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, color: COLORS.secondary, textTransform: 'uppercase' },

  // Refer
  referCard: {
    backgroundColor: 'rgba(26,25,25,0.4)',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: `${COLORS.outlineVariant}10`,
    overflow: 'hidden',
  },
  referContent: { flexDirection: 'row', padding: 24, gap: 20, alignItems: 'center' },
  referText: { flex: 1, gap: 12 },
  referTitle: { fontSize: 20, fontWeight: '800', color: COLORS.primary, letterSpacing: -0.5 },
  referDesc: { fontSize: 13, color: COLORS.onSurfaceVariant, lineHeight: 20 },
  referButton: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
  },
  referButtonText: { fontSize: 12, fontWeight: '900', letterSpacing: 1, color: '#000000', textTransform: 'uppercase' },
  referImagePlaceholder: {
    width: 120,
    height: 80,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceContainerHighest,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Settings
  settingsCard: {
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: RADIUS.lg,
    padding: 20,
    gap: 0,
  },
  settingsLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 3, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: 16 },
  settingsItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  settingsItemBorder: { borderTopWidth: 1, borderTopColor: `${COLORS.outlineVariant}15`, marginTop: 4, paddingTop: 16 },
  settingsItemLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingsItemText: { fontSize: 14, fontWeight: '500', color: COLORS.onSurface },
  logoutItem: { marginTop: 8, paddingTop: 16, borderTopWidth: 1, borderTopColor: `${COLORS.outlineVariant}15` },
  logoutText: { fontSize: 12, fontWeight: '700', letterSpacing: 2, color: COLORS.error, textTransform: 'uppercase' },
});
