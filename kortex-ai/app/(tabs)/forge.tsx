import React, { useEffect, useState, useCallback, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/colors';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/lib/supabase';

interface Course {
  id: string;
  title: string;
  code: string;
  chapter: string;
  progress: number;
}

interface RecommendedItem {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  wide?: boolean;
}

const RECOMMENDED: RecommendedItem[] = [
  { id: '1', title: 'Big O Notation Basics', subtitle: '12 min read', icon: 'psychology' },
  { id: '2', title: 'Mastering Linked Lists', subtitle: '8 min quiz', icon: 'account-tree' },
  { id: '3', title: 'Advanced Recursion AI Lab', subtitle: 'ALGORITHMS • HARD', icon: 'memory', wide: true },
];

// Memoized recommendation card — prevents re-renders on parent state changes
const RecommendationCard = memo(({ item }: { item: RecommendedItem }) => (
  <Pressable
    style={({ pressed }) => [
      styles.recCard,
      item.wide ? styles.recCardWide : styles.recCardNarrow,
      pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
    ]}
    onPress={() => router.push(`/tutor/${item.id}`)}
    accessibilityLabel={item.title}
    accessibilityRole="button"
  >
    <View style={styles.recIconBox}>
      <MaterialIcons name={item.icon as any} size={16} color={COLORS.primary} />
    </View>
    <View style={styles.recTextBox}>
      <Text style={styles.recTitle} numberOfLines={2}>{item.title}</Text>
      <Text style={styles.recSubtitle}>{item.subtitle}</Text>
    </View>
    {item.wide && (
      <MaterialIcons name="chevron-right" size={22} color={COLORS.primary} />
    )}
  </Pressable>
));

RecommendationCard.displayName = 'RecommendationCard';

const renderRecommendation = ({ item }: { item: RecommendedItem }) => (
  <RecommendationCard item={item} />
);
const keyExtractor = (item: RecommendedItem) => item.id;

export default function ForgeDashboard() {
  const { profile } = useAuthStore();
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ minutesToday: 0, questionsAnswered: 0, streakDays: 7 });

  const firstName = profile?.full_name?.split(' ')[0] ?? 'Scholar';

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch first enrolled course
      const { data: course } = await supabase
        .from('courses')
        .select('id, title, code')
        .limit(1)
        .single();

      if (course) {
        setActiveCourse({
          id: course.id,
          title: course.title ?? 'CSC 201: Data Structures',
          code: course.code ?? 'CSC 201',
          chapter: 'Chapter 4: Tree Traversal',
          progress: 68,
        });
      }
    } catch (e) {
      // Use mock data if DB fetch fails
      setActiveCourse({
        id: 'mock-1',
        title: 'CSC 201: Data Structures',
        code: 'CSC 201',
        chapter: 'Chapter 4: Tree Traversal',
        progress: 68,
      });
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
        <Pressable
          onPress={() => router.push('/elite')}
          style={styles.avatar}
          accessibilityLabel="View profile"
          accessibilityRole="button"
          hitSlop={8}
        >
          <MaterialIcons name="person" size={20} color={COLORS.onSurfaceVariant} />
        </Pressable>
          <Text style={styles.brandText}>KORTEX</Text>
        </View>
        <Pressable
          style={styles.notifButton}
          accessibilityLabel="Notifications"
          accessibilityRole="button"
          hitSlop={8}
        >
          <MaterialIcons name="notifications" size={22} color={COLORS.onSurfaceVariant} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting */}
        <View style={styles.greetingRow}>
          <View>
            <Text style={styles.greetingLabel}>WELCOME BACK</Text>
            <Text style={styles.greetingName}>{getGreeting()}, {firstName}!</Text>
          </View>
          <View style={styles.streakBadge}>
            <MaterialIcons name="local-fire-department" size={14} color={COLORS.primary} />
            <Text style={styles.streakText}>{stats.streakDays} DAY STREAK</Text>
          </View>
        </View>

        {/* Active Course Card */}
        {activeCourse && (
          <View style={styles.activeCourseCard}>
            <View style={styles.glowAccent} />
            <View style={styles.activeCourseTop}>
              <View>
                <View style={styles.activeBadge}>
                  <Text style={styles.activeBadgeText}>ACTIVE COURSE</Text>
                </View>
                <Text style={styles.activeCourseTitle}>{activeCourse.title}</Text>
              </View>
              <MaterialIcons name="auto-stories" size={24} color={COLORS.primary} />
            </View>
            <View style={styles.progressSection}>
              <View style={styles.progressLabelRow}>
                <Text style={styles.chapterLabel}>{activeCourse.chapter}</Text>
                <Text style={styles.progressPercent}>{activeCourse.progress}%</Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${activeCourse.progress}%` }]} />
              </View>
            </View>
            <Pressable
              style={({ pressed }) => [styles.aiButton, pressed && { opacity: 0.88, transform: [{ scale: 0.98 }] }]}
              onPress={() => router.push(`/tutor/${activeCourse.id}`)}
              accessibilityLabel="Ask AI Tutor"
              accessibilityRole="button"
            >
              <MaterialIcons name="bolt" size={20} color="#000000" />
              <Text style={styles.aiButtonText}>ASK AI TUTOR</Text>
            </Pressable>
          </View>
        )}

        {/* Stats grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <MaterialIcons name="schedule" size={24} color={COLORS.primary} />
            <Text style={styles.statNumber}>142</Text>
            <Text style={styles.statLabel}>MINUTES TODAY</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialIcons name="quiz" size={24} color={COLORS.primary} />
            <Text style={styles.statNumber}>24</Text>
            <Text style={styles.statLabel}>QUESTIONS ANSWERED</Text>
          </View>
        </View>

        {/* Recommendations */}
        <View style={styles.recSection}>
          <View style={styles.recHeader}>
            <Text style={styles.recHeading}>Recommended for You</Text>
            <Pressable
              onPress={() => router.push('/(tabs)/pulse')}
              hitSlop={8}
              accessibilityLabel="View all courses"
            >
              <Text style={styles.viewAllText}>VIEW ALL</Text>
            </Pressable>
          </View>

          <View style={styles.recGrid}>
            {/* Two narrow cards side by side */}
            <View style={styles.recRow}>
              {RECOMMENDED.filter((r) => !r.wide).map((item) => (
                <RecommendationCard key={item.id} item={item} />
              ))}
            </View>
            {/* Wide card */}
            {RECOMMENDED.filter((r) => r.wide).map((item) => (
              <RecommendationCard key={item.id} item={item} />
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    height: 64,
    borderBottomWidth: 1,
    borderBottomColor: `${COLORS.outlineVariant}20`,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  topBarLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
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
  brandText: { fontSize: 22, fontWeight: '900', letterSpacing: -1, color: COLORS.primary, textTransform: 'uppercase' },
  notifButton: { width: 44, height: 44, borderRadius: 12, backgroundColor: COLORS.surfaceContainerHigh, justifyContent: 'center', alignItems: 'center' },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 24, gap: 28 },
  greetingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  greetingLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 3, color: COLORS.onSurfaceVariant, textTransform: 'uppercase', marginBottom: 4 },
  greetingName: { fontSize: 26, fontWeight: '900', color: COLORS.onSurface, letterSpacing: -0.5 },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceContainerHighest,
    borderWidth: 1,
    borderColor: `${COLORS.outlineVariant}50`,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  streakText: { fontSize: 9, fontWeight: '700', letterSpacing: 1.5, color: COLORS.onSurface, textTransform: 'uppercase' },
  activeCourseCard: {
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: `${COLORS.outlineVariant}20`,
    overflow: 'hidden',
    gap: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 8,
  },
  glowAccent: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.primary,
    opacity: 0.08,
  },
  activeCourseTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  activeBadge: {
    backgroundColor: `${COLORS.primary}15`,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  activeBadgeText: { fontSize: 9, fontWeight: '700', letterSpacing: 2, color: COLORS.primary, textTransform: 'uppercase' },
  activeCourseTitle: { fontSize: 17, fontWeight: '800', color: COLORS.onSurface, letterSpacing: -0.3, maxWidth: '80%' },
  progressSection: { gap: 8 },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between' },
  chapterLabel: { fontSize: 12, color: COLORS.onSurfaceVariant },
  progressPercent: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  progressBar: { height: 4, backgroundColor: COLORS.surfaceContainerHighest, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 2, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.6, shadowRadius: 6 },
  aiButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    minHeight: 52,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  aiButtonText: { fontSize: 13, fontWeight: '900', letterSpacing: 2, color: '#000000', textTransform: 'uppercase' },
  statsGrid: { flexDirection: 'row', gap: 16 },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 16,
    padding: 20,
    gap: 12,
    borderWidth: 1,
    borderColor: `${COLORS.outlineVariant}20`,
  },
  statNumber: { fontSize: 28, fontWeight: '900', letterSpacing: -1, color: COLORS.onSurface },
  statLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 2, color: COLORS.onSurfaceVariant, textTransform: 'uppercase' },
  recSection: { gap: 16 },
  recHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  recHeading: { fontSize: 17, fontWeight: '800', color: COLORS.onSurface, letterSpacing: -0.3 },
  viewAllText: { fontSize: 10, fontWeight: '700', letterSpacing: 2, color: COLORS.primary, textTransform: 'uppercase' },
  recGrid: { gap: 12 },
  recRow: { flexDirection: 'row', gap: 12 },
  recCard: {
    backgroundColor: COLORS.surfaceContainerHigh,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: `${COLORS.outlineVariant}20`,
  },
  recCardNarrow: { flex: 1, minHeight: 140, justifyContent: 'space-between' },
  recCardWide: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  recIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: `${COLORS.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  recTextBox: { flex: 1 },
  recTitle: { fontSize: 13, fontWeight: '700', color: COLORS.onSurface, lineHeight: 18 },
  recSubtitle: { fontSize: 10, color: COLORS.onSurfaceVariant, marginTop: 4 },
});
