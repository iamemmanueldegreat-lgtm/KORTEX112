import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/colors';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/lib/supabase';
import { router } from 'expo-router';

interface ClassCard {
  id: string;
  code: string;
  title: string;
  category: string;
  students: number;
  materials: number;
  progress: number;
  accentColor: string;
}

interface FeedItem {
  id: string;
  studentName: string;
  query: string;
  course: string;
  timeAgo: string;
}

const MOCK_CLASSES: ClassCard[] = [
  { id: '1', code: 'MTH 101', title: 'General Mathematics I', category: 'Active Core', students: 124, materials: 12, progress: 68, accentColor: COLORS.primary },
  { id: '2', code: 'CSC 201', title: 'Data Structures', category: 'Engineering', students: 86, materials: 8, progress: 45, accentColor: COLORS.secondary },
];

const MOCK_FEED: FeedItem[] = [
  { id: '1', studentName: 'Chidera', query: '"Explain Fourier Transform using a coffee analogy"', course: 'MTH 101', timeAgo: '2m ago' },
  { id: '2', studentName: 'Marcus', query: '"Difference between B-Trees and Binary Search Trees?"', course: 'CSC 201', timeAgo: '15m ago' },
  { id: '3', studentName: 'Sarah', query: '"Summarize Week 4 Lecture Notes: Linear Algebra"', course: 'MTH 101', timeAgo: '1h ago' },
];

export default function AdminOverview() {
  const { profile } = useAuthStore();
  const [classes, setClasses] = useState<ClassCard[]>(MOCK_CLASSES);
  const [feed, setFeed] = useState<FeedItem[]>(MOCK_FEED);
  const [loading, setLoading] = useState(false);

  const renderFeedItem = ({ item }: { item: FeedItem }) => (
    <View style={styles.feedItem}>
      <View style={styles.feedAvatar}>
        <MaterialIcons name="person" size={16} color={COLORS.secondary} />
      </View>
      <View style={styles.feedContent}>
        <Text style={styles.feedText}>
          <Text style={styles.feedName}>{item.studentName}</Text>
          {' asked AI: '}
          <Text style={styles.feedQuery}>{item.query}</Text>
        </Text>
        <Text style={styles.feedMeta}>{item.course} • {item.timeAgo}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerAvatar}>
            <MaterialIcons name="admin-panel-settings" size={20} color={COLORS.onSurfaceVariant} />
          </View>
          <Text style={styles.headerTitle}>Admin Console</Text>
        </View>
        <Pressable style={styles.headerAction} accessibilityLabel="Analytics" hitSlop={8}>
          <MaterialIcons name="monitor" size={22} color={COLORS.onSurfaceVariant} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.heroSection}>
          <View>
            <Text style={styles.heroSub}>PERFORMANCE OVERVIEW</Text>
             <Text style={styles.heroTitle}>
               KORTEX{'\n'}
               <Text style={styles.heroAccent}>FLOW</Text>
             </Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.registerButton, pressed && { opacity: 0.87, transform: [{ scale: 0.97 }] }]}
            accessibilityLabel="Register new class"
            accessibilityRole="button"
          >
            <MaterialIcons name="add-circle" size={20} color="#000000" />
            <Text style={styles.registerText}>Register New Class</Text>
          </Pressable>
        </View>

        {/* Class cards */}
        <View style={styles.classCards}>
          {classes.map((cls) => (
            <Pressable
              key={cls.id}
              style={[styles.classCard, { borderLeftColor: cls.accentColor }]}
              onPress={() => router.push(`/admin/(tabs)/uploads`)}
              accessibilityLabel={`${cls.code}: ${cls.title}`}
              accessibilityRole="button"
            >
              <View style={styles.classCardTop}>
                <View>
                  <View style={[styles.classBadge, { backgroundColor: `${cls.accentColor}15` }]}>
                    <Text style={[styles.classBadgeText, { color: cls.accentColor }]}>{cls.category.toUpperCase()}</Text>
                  </View>
                  <Text style={styles.classCode}>{cls.code}</Text>
                  <Text style={styles.classTitle}>{cls.title}</Text>
                </View>
                <View style={styles.studentCountBox}>
                  <Text style={[styles.studentCount, { color: cls.accentColor }]}>{cls.students}</Text>
                  <Text style={styles.studentLabel}>Students</Text>
                </View>
              </View>

              <View>
                <View style={styles.progressLabelRow}>
                  <Text style={styles.progressLabel}>Syllabus Completion</Text>
                  <Text style={[styles.progressPercent, { color: cls.accentColor }]}>{cls.progress}%</Text>
                </View>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${cls.progress}%`, backgroundColor: cls.accentColor }]} />
                </View>
              </View>

              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{cls.materials}</Text>
                  <Text style={styles.statLabel}>MATERIALS</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>450+</Text>
                  <Text style={styles.statLabel}>AI QUERIES</Text>
                </View>
              </View>
            </Pressable>
          ))}
        </View>

        {/* AI Feed */}
        <View style={styles.feedCard}>
          <View style={styles.feedHeader}>
            <View style={styles.feedHeaderLeft}>
              <MaterialIcons name="auto-awesome" size={18} color={COLORS.primary} />
              <Text style={styles.feedHeaderTitle}>AI ENGAGEMENT FEED</Text>
            </View>
            <View style={styles.pulseDot} />
          </View>
          <FlatList
            data={feed}
            renderItem={renderFeedItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={styles.feedSeparator} />}
          />
        </View>

        {/* Metrics */}
        <View style={styles.metricsCard}>
          <Text style={styles.metricsLabel}>ENGAGEMENT VELOCITY</Text>
          <View style={styles.metricsRow}>
            <Text style={styles.metricsNumber}>8.4</Text>
            <Text style={styles.metricsUnit}>pts</Text>
          </View>
          <Text style={styles.metricsSub}>12% increase from previous week</Text>
          {/* Mini bar chart */}
          <View style={styles.barChart}>
            {[40, 60, 45, 80, 100, 70].map((h, i) => (
              <View
                key={i}
                style={[
                  styles.bar,
                  { height: (h / 100) * 56, backgroundColor: i === 4 ? COLORS.primary : COLORS.surfaceContainerHighest },
                ]}
              />
            ))}
          </View>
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
    paddingVertical: 16,
    backgroundColor: COLORS.background,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.surfaceContainerHighest, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: `${COLORS.outlineVariant}20` },
  headerTitle: { fontSize: 22, fontWeight: '700', letterSpacing: -0.5, color: COLORS.primary },
  headerAction: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 32, gap: 24 },
  heroSection: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 },
  heroSub: { fontSize: 11, fontWeight: '600', letterSpacing: 2, color: COLORS.secondary, textTransform: 'uppercase', marginBottom: 4 },
  heroTitle: { fontSize: 48, fontWeight: '900', letterSpacing: -2, color: COLORS.onSurface, lineHeight: 52, textTransform: 'uppercase' },
  heroAccent: { color: COLORS.primary },
  registerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 14,
    minHeight: 52,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  registerText: { fontSize: 13, fontWeight: '700', color: '#000000' },
  classCards: { gap: 16 },
  classCard: {
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: 16,
    padding: 24,
    gap: 20,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: `${COLORS.outlineVariant}20`,
  },
  classCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  classBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginBottom: 8 },
  classBadgeText: { fontSize: 9, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase' },
  classCode: { fontSize: 32, fontWeight: '900', letterSpacing: -1, color: COLORS.onSurface },
  classTitle: { fontSize: 13, color: COLORS.onSurfaceVariant, marginTop: 2 },
  studentCountBox: { alignItems: 'flex-end' },
  studentCount: { fontSize: 28, fontWeight: '900', letterSpacing: -1 },
  studentLabel: { fontSize: 9, color: COLORS.onSurfaceVariant, textTransform: 'uppercase', letterSpacing: 1 },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, color: COLORS.onSurface },
  progressPercent: { fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  progressBar: { height: 2, backgroundColor: COLORS.surfaceContainerHighest, borderRadius: 1, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 1 },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  statItem: { alignItems: 'flex-start' },
  statNumber: { fontSize: 22, fontWeight: '900', letterSpacing: -0.5, color: COLORS.onSurface },
  statLabel: { fontSize: 9, color: COLORS.onSurfaceVariant, textTransform: 'uppercase', letterSpacing: 1 },
  statDivider: { width: 1, height: 32, backgroundColor: `${COLORS.outlineVariant}20` },
  feedCard: { backgroundColor: COLORS.surfaceContainer, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: `${COLORS.outlineVariant}20` },
  feedHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: `${COLORS.outlineVariant}10` },
  feedHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  feedHeaderTitle: { fontSize: 13, fontWeight: '700', letterSpacing: 1.5, color: COLORS.onSurface, textTransform: 'uppercase' },
  pulseDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary },
  feedItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: 20, paddingVertical: 14 },
  feedAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: `${COLORS.secondaryContainer}20`, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  feedContent: { flex: 1, gap: 4 },
  feedText: { fontSize: 13, color: COLORS.onSurface, lineHeight: 20 },
  feedName: { fontWeight: '700', color: COLORS.primary },
  feedQuery: { fontStyle: 'italic' },
  feedMeta: { fontSize: 10, color: COLORS.onSurfaceVariant, textTransform: 'uppercase', letterSpacing: 0.5 },
  feedSeparator: { height: 1, backgroundColor: `${COLORS.outlineVariant}10`, marginHorizontal: 20 },
  metricsCard: { backgroundColor: COLORS.surfaceContainer, borderRadius: 16, padding: 24, gap: 8, borderWidth: 1, borderColor: `${COLORS.outlineVariant}20` },
  metricsLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 2, color: COLORS.onSurfaceVariant, textTransform: 'uppercase' },
  metricsRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  metricsNumber: { fontSize: 56, fontWeight: '900', letterSpacing: -2, color: COLORS.onSurface },
  metricsUnit: { fontSize: 18, fontWeight: '700', color: COLORS.primary },
  metricsSub: { fontSize: 12, color: COLORS.onSurfaceVariant },
  barChart: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: 56, marginTop: 16 },
  bar: { flex: 1, borderRadius: 4 },
});
