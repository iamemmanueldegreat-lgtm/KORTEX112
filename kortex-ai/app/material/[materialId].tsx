import React, { useState, useCallback, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, RADIUS } from '@/constants/colors';
import { supabase } from '@/lib/supabase';

interface MaterialDetail {
  id: string;
  title: string;
  courseCode: string;
  department: string;
  level: string;
  school: string;
  fileUrl: string;
  fileType: string;
  aiStatus: string;
  description: string;
}

interface Chapter {
  id: string;
  title: string;
  pages: string;
  icon: string;
}

const MOCK_CHAPTERS: Chapter[] = [
  { id: 'ch1', title: 'Introduction & Fundamentals', pages: '1–24', icon: 'menu-book' },
  { id: 'ch2', title: 'Core Concepts', pages: '25–52', icon: 'science' },
  { id: 'ch3', title: 'Advanced Topics', pages: '53–78', icon: 'psychology' },
  { id: 'ch4', title: 'Practical Applications', pages: '79–100', icon: 'build' },
  { id: 'ch5', title: 'Review & Summary', pages: '101–120', icon: 'summarize' },
];

export default function MaterialDetailScreen() {
  const { materialId } = useLocalSearchParams<{ materialId: string }>();
  const [material, setMaterial] = useState<MaterialDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [chapters] = useState<Chapter[]>(MOCK_CHAPTERS);

  React.useEffect(() => {
    fetchMaterial();
  }, []);

  const fetchMaterial = async () => {
    try {
      const { data } = await supabase
        .from('materials')
        .select('*')
        .eq('id', materialId)
        .single();

      if (data) {
        setMaterial({
          id: data.id,
          title: data.title ?? '',
          courseCode: data.title?.split(' — ')[0] ?? '',
          department: data.department ?? '',
          level: data.level ?? '',
          school: data.school ?? '',
          fileUrl: data.file_url ?? '',
          fileType: data.file_type ?? 'pdf',
          aiStatus: data.ai_status ?? 'ready',
          description: data.description ?? 'Course material uploaded by your class representative.',
        });
      }
    } catch {
      // Fallback to mock
      setMaterial({
        id: materialId ?? '1',
        title: 'Data Structures & Algorithms',
        courseCode: 'CSC 201',
        department: 'Computer Science',
        level: '200L',
        school: '',
        fileUrl: '',
        fileType: 'pdf',
        aiStatus: 'ready',
        description: 'Course material uploaded by your class representative.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStudy = useCallback((chapter: Chapter) => {
    if (!material) return;
    router.push({
      pathname: '/tutor/[materialId]',
      params: { materialId: material.id, chapterTitle: chapter.title, chapterId: chapter.id },
    });
  }, [material]);

  const handleQuiz = useCallback(() => {
    if (!material) return;
    router.push({
      pathname: '/quiz/[courseId]',
      params: { courseId: material.id, courseTitle: material.title },
    });
  }, [material]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.loadingCenter}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!material) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.loadingCenter}>
          <MaterialIcons name="error-outline" size={48} color={COLORS.error} />
          <Text style={styles.errorText}>Could not load material</Text>
          <Pressable onPress={() => router.back()} style={styles.errorBack}>
            <Text style={styles.errorBackText}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={8}
          accessibilityLabel="Go back"
        >
          <MaterialIcons name="arrow-back" size={24} color={COLORS.primary} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerCode}>{material.courseCode}</Text>
          <Text style={styles.headerTitle} numberOfLines={1}>{material.title}</Text>
        </View>
        <Pressable
          onPress={handleQuiz}
          style={styles.quizHeaderButton}
          accessibilityLabel="Take quiz"
        >
          <MaterialIcons name="quiz" size={20} color={COLORS.primary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Material Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <View style={styles.infoIconBox}>
              <MaterialIcons name="menu-book" size={28} color={COLORS.primary} />
            </View>
            <View style={styles.infoBadges}>
              <View style={styles.aiBadge}>
                <MaterialIcons name="auto-awesome" size={10} color={COLORS.primary} />
                <Text style={styles.aiBadgeText}>AI READY</Text>
              </View>
              <View style={styles.fileBadge}>
                <Text style={styles.fileBadgeText}>{material.fileType.toUpperCase()}</Text>
              </View>
            </View>
          </View>
          <Text style={styles.infoTitle}>{material.title}</Text>
          <Text style={styles.infoDesc}>{material.description}</Text>
          <View style={styles.infoMeta}>
            {material.department ? (
              <View style={styles.metaTag}>
                <MaterialIcons name="school" size={12} color={COLORS.secondary} />
                <Text style={styles.metaText}>{material.department}</Text>
              </View>
            ) : null}
            {material.level ? (
              <View style={styles.metaTag}>
                <MaterialIcons name="person" size={12} color={COLORS.secondary} />
                <Text style={styles.metaText}>{material.level}</Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Chapters / Topics */}
        <View style={styles.chaptersSection}>
          <View style={styles.chaptersHeader}>
            <MaterialIcons name="list" size={20} color={COLORS.primary} />
            <Text style={styles.chaptersLabel}>CHAPTERS & TOPICS</Text>
          </View>
          <Text style={styles.chaptersHint}>Select a topic to start studying with AI</Text>

          {chapters.map((chapter, i) => (
            <Pressable
              key={chapter.id}
              onPress={() => handleStudy(chapter)}
              style={({ pressed }) => [
                styles.chapterCard,
                pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
              ]}
              accessibilityLabel={`Study ${chapter.title}`}
            >
              <View style={styles.chapterLeft}>
                <View style={styles.chapterIconBox}>
                  <MaterialIcons name={chapter.icon as any} size={22} color={COLORS.primary} />
                </View>
                <View style={styles.chapterInfo}>
                  <Text style={styles.chapterTitle}>{chapter.title}</Text>
                  <Text style={styles.chapterPages}>Pages {chapter.pages}</Text>
                </View>
              </View>
              <View style={styles.chapterRight}>
                <Text style={styles.studyText}>STUDY</Text>
                <MaterialIcons name="arrow-forward" size={18} color={COLORS.primary} />
              </View>
            </Pressable>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsSection}>
          <Pressable
            onPress={() => handleStudy({ id: 'general', title: 'General', pages: '', icon: 'chat' })}
            style={({ pressed }) => [styles.actionCard, pressed && { opacity: 0.85 }]}
            accessibilityLabel="Ask general questions"
          >
            <View style={styles.actionIconBox}>
              <MaterialIcons name="chat" size={24} color={COLORS.primary} />
            </View>
            <View style={styles.actionTextGroup}>
              <Text style={styles.actionTitle}>Ask General Questions</Text>
              <Text style={styles.actionDesc}>Don't know which chapter? Just ask.</Text>
            </View>
            <MaterialIcons name="arrow-forward" size={20} color={COLORS.primary} />
          </Pressable>

          <Pressable
            onPress={handleQuiz}
            style={({ pressed }) => [styles.actionCard, styles.quizActionCard, pressed && { opacity: 0.85 }]}
            accessibilityLabel="Take a quiz"
          >
            <View style={[styles.actionIconBox, styles.quizActionIconBox]}>
              <MaterialIcons name="quiz" size={24} color="#000000" />
            </View>
            <View style={styles.actionTextGroup}>
              <Text style={styles.quizActionTitle}>Take a Quiz</Text>
              <Text style={styles.quizActionDesc}>Test your knowledge on this material.</Text>
            </View>
            <MaterialIcons name="arrow-forward" size={20} color="#000000" />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  loadingCenter: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
  errorText: { fontSize: 16, color: COLORS.onSurfaceVariant, textAlign: 'center' },
  errorBack: { paddingHorizontal: 24, paddingVertical: 12, backgroundColor: COLORS.primary, borderRadius: RADIUS.sm, minHeight: 48, justifyContent: 'center' },
  errorBackText: { fontSize: 14, fontWeight: '700', color: '#000000', textTransform: 'uppercase' },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    height: 64,
    borderBottomWidth: 1,
    borderBottomColor: `${COLORS.outlineVariant}15`,
    backgroundColor: 'rgba(0,0,0,0.8)',
    gap: 12,
  },
  backButton: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  headerCode: { fontSize: 10, fontWeight: '700', letterSpacing: 2, color: COLORS.secondary, textTransform: 'uppercase' },
  headerTitle: { fontSize: 16, fontWeight: '800', color: COLORS.onSurface },
  quizHeaderButton: { width: 44, height: 44, borderRadius: 12, backgroundColor: `${COLORS.primary}15`, justifyContent: 'center', alignItems: 'center' },

  scrollContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40, gap: 24 },

  // Info Card
  infoCard: {
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: RADIUS.lg,
    padding: 20,
    gap: 16,
  },
  infoHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoIconBox: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.md,
    backgroundColor: `${COLORS.primary}12`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoBadges: { flexDirection: 'row', gap: 8 },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: `${COLORS.primary}15`,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  aiBadgeText: { fontSize: 9, fontWeight: '700', letterSpacing: 1, color: COLORS.primary, textTransform: 'uppercase' },
  fileBadge: {
    backgroundColor: COLORS.surfaceContainerHighest,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  fileBadgeText: { fontSize: 9, fontWeight: '700', letterSpacing: 1, color: COLORS.onSurfaceVariant, textTransform: 'uppercase' },
  infoTitle: { fontSize: 20, fontWeight: '800', color: COLORS.onSurface, letterSpacing: -0.5 },
  infoDesc: { fontSize: 13, color: COLORS.onSurfaceVariant, lineHeight: 20 },
  infoMeta: { flexDirection: 'row', gap: 10 },
  metaTag: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, color: COLORS.secondary, fontWeight: '600' },

  // Chapters
  chaptersSection: { gap: 16 },
  chaptersHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chaptersLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 2, color: COLORS.onSurfaceVariant, textTransform: 'uppercase' },
  chaptersHint: { fontSize: 13, color: COLORS.onSurfaceVariant, marginTop: -8 },
  chapterCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.md,
    padding: 16,
    borderWidth: 1,
    borderColor: `${COLORS.outlineVariant}15`,
    minHeight: 72,
  },
  chapterLeft: { flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 },
  chapterIconBox: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.sm,
    backgroundColor: `${COLORS.primary}10`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chapterInfo: { flex: 1, gap: 4 },
  chapterTitle: { fontSize: 15, fontWeight: '700', color: COLORS.onSurface },
  chapterPages: { fontSize: 11, color: COLORS.onSurfaceVariant },
  chapterRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  studyText: { fontSize: 10, fontWeight: '700', letterSpacing: 1.5, color: COLORS.primary, textTransform: 'uppercase' },

  // Actions
  actionsSection: { gap: 12 },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.md,
    padding: 16,
    borderWidth: 1,
    borderColor: `${COLORS.outlineVariant}15`,
    gap: 14,
    minHeight: 72,
  },
  actionIconBox: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.sm,
    backgroundColor: `${COLORS.primary}12`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionTextGroup: { flex: 1, gap: 4 },
  actionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.onSurface },
  actionDesc: { fontSize: 12, color: COLORS.onSurfaceVariant },
  quizActionCard: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  quizActionIconBox: { backgroundColor: 'rgba(0,0,0,0.1)' },
  quizActionTitle: { fontSize: 15, fontWeight: '700', color: '#000000' },
  quizActionDesc: { fontSize: 12, color: 'rgba(0,0,0,0.5)' },
});
