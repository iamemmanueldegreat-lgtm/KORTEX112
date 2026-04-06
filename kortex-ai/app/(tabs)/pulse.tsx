import React, { useState, useEffect, useCallback, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/colors';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';

interface Material {
  id: string;
  title: string;
  courseCode: string;
  department: string;
  level: string;
  school: string;
  description: string;
  fileUrl: string;
  fileType: string;
  aiStatus: string;
}

const MOCK_MATERIALS: Material[] = [
  { id: '1', title: 'Data Structures & Algorithms', courseCode: 'CSC 201', department: 'Computer Science', level: '200L', school: '', description: 'Master fundamental architectures of modern computing. From linked lists to complex graph algorithms.', fileUrl: '', fileType: 'pdf', aiStatus: 'ready' },
  { id: '2', title: 'Calculus I', courseCode: 'MTH 101', department: 'Mathematics', level: '100L', school: '', description: 'The language of change. Explore limits, derivatives, and the fundamental beauty of integration.', fileUrl: '', fileType: 'pdf', aiStatus: 'ready' },
  { id: '3', title: 'General Physics', courseCode: 'PHY 102', department: 'Physics', level: '100L', school: '', description: 'Unlocking the mechanics of the universe. From classical dynamics to electromagnetism.', fileUrl: '', fileType: 'pdf', aiStatus: 'ready' },
  { id: '4', title: 'UI/UX Design Principles', courseCode: 'ART 304', department: 'Fine Arts', level: '300L', school: '', description: 'Master the kinetic lens. High-performance visual communication and interaction design.', fileUrl: '', fileType: 'pdf', aiStatus: 'ready' },
];

export default function LibraryScreen() {
  const { profile } = useAuthStore();
  const [query, setQuery] = useState('');
  const [materials, setMaterials] = useState<Material[]>(MOCK_MATERIALS);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'mine'>('all');

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    setLoading(true);
    try {
      const { data } = await supabase.from('materials').select('*').eq('ai_status', 'ready');
      if (data && data.length > 0) {
        setMaterials(
          data.map((m: any) => ({
            id: m.id,
            title: m.title ?? '',
            courseCode: m.title?.split(' — ')[0] ?? '',
            department: m.department ?? '',
            level: m.level ?? '',
            school: m.school ?? '',
            description: m.description ?? 'Course material uploaded by your class representative.',
            fileUrl: m.file_url ?? '',
            fileType: m.file_type ?? 'pdf',
            aiStatus: m.ai_status ?? 'ready',
          }))
        );
      }
    } catch {
      // Keep mock data
    } finally {
      setLoading(false);
    }
  };

  const filtered = materials.filter((m) => {
    const matchQuery =
      query.trim() === '' ||
      m.title.toLowerCase().includes(query.toLowerCase()) ||
      m.courseCode.toLowerCase().includes(query.toLowerCase());

    if (filter === 'mine' && profile) {
      const matchDept = m.department === '' || m.department === profile.department;
      const matchLevel = m.level === '' || m.level === profile.level;
      const matchSchool = m.school === '' || m.school === profile.school;
      return matchQuery && matchDept && matchLevel && matchSchool;
    }

    return matchQuery;
  });

  const filterChips = [
    { key: 'all' as const, label: 'All' },
    { key: 'mine' as const, label: `My Courses` },
  ];

  const renderFilter = useCallback(
    ({ item }: { item: (typeof filterChips)[0] }) => (
      <Pressable
        onPress={() => setFilter(item.key)}
        style={[styles.filterChip, filter === item.key && styles.filterChipActive]}
        accessibilityLabel={`Filter by ${item.label}`}
        accessibilityRole="radio"
        accessibilityState={{ checked: filter === item.key }}
      >
        <Text style={[styles.filterText, filter === item.key && styles.filterTextActive]}>
          {item.label.toUpperCase()}
        </Text>
      </Pressable>
    ),
    [filter]
  );

  const renderMaterial = useCallback(
    ({ item }: { item: Material }) => (
      <MaterialCard item={item} onPress={() => router.push({ pathname: '/material/[materialId]' as any, params: { materialId: item.id } })} />
    ),
    []
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>
              Explore Your{'\n'}
              <Text style={styles.headerAccent}>Library</Text>
            </Text>
            {profile && (
              <View style={styles.profileBadge}>
                <MaterialIcons name="school" size={12} color={COLORS.primary} />
                <Text style={styles.profileBadgeText}>
                  {profile.department} • {profile.level}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Search */}
        <View style={styles.searchBox}>
          <MaterialIcons name="search" size={20} color={COLORS.onSurfaceVariant} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search courses or materials..."
            placeholderTextColor={`${COLORS.onSurfaceVariant}60`}
            value={query}
            onChangeText={setQuery}
            accessibilityLabel="Search materials"
          />
        </View>

        {/* Filter chips */}
        <FlatList
          data={filterChips}
          renderItem={renderFilter}
          keyExtractor={(item) => item.key}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
        />
      </View>

      {/* Material grid */}
      {loading ? (
        <ActivityIndicator style={{ marginTop: 48 }} color={COLORS.primary} />
      ) : (
        <FlatList
          data={filtered}
          renderItem={renderMaterial}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.materialList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <MaterialIcons name="menu-book" size={48} color={COLORS.outlineVariant} />
              <Text style={styles.emptyText}>
                {filter === 'mine' ? 'No materials for your course yet' : 'No materials found'}
              </Text>
              {filter === 'mine' && (
                <Text style={styles.emptyHint}>
                  Ask your class rep to upload materials for your department.
                </Text>
              )}
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const MaterialCard = memo(({ item, onPress }: { item: Material; onPress: () => void }) => (
  <Pressable
    style={({ pressed }) => [styles.card, pressed && { opacity: 0.88, transform: [{ scale: 0.97 }] }]}
    onPress={onPress}
    accessibilityLabel={`${item.courseCode}: ${item.title}`}
    accessibilityRole="button"
  >
    <View style={styles.cardThumb}>
      <MaterialIcons name="menu-book" size={32} color={COLORS.onSurfaceVariant} />
      <View style={styles.aiBadge}>
        <MaterialIcons name="auto-awesome" size={10} color={COLORS.primary} />
        <Text style={styles.aiBadgeText}>AI</Text>
      </View>
      <View style={styles.thumbOverlay} />
    </View>

    <View style={styles.cardBody}>
      <Text style={styles.cardCode}>{item.courseCode}</Text>
      <Text style={styles.cardTitle}>{item.title}</Text>
      <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>
      <View style={styles.cardFooter}>
        <View style={styles.cardMeta}>
          {item.department ? (
            <Text style={styles.cardMetaText}>{item.department}</Text>
          ) : null}
          {item.level ? (
            <>
              <Text style={styles.cardMetaDot}>•</Text>
              <Text style={styles.cardMetaText}>{item.level}</Text>
            </>
          ) : null}
        </View>
        <View style={styles.initButton}>
            <Text style={styles.initText}>VIEW MATERIAL</Text>
          <MaterialIcons name="arrow-forward" size={14} color={COLORS.primary} />
        </View>
      </View>
    </View>
  </Pressable>
));
MaterialCard.displayName = 'MaterialCard';

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingHorizontal: 24, paddingTop: 24, gap: 20 },
  headerTop: { gap: 8 },
  headerTitle: { fontSize: 36, fontWeight: '900', letterSpacing: -1.5, color: COLORS.onSurface },
  headerAccent: { color: COLORS.primary },
  profileBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  profileBadgeText: { fontSize: 12, color: COLORS.primary, fontWeight: '600' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerHighest,
    borderRadius: 14,
    paddingHorizontal: 16,
    minHeight: 52,
  },
  searchIcon: { marginRight: 12 },
  searchInput: { flex: 1, fontSize: 14, color: '#ffffff', minHeight: 52 },
  filterList: { paddingRight: 24, gap: 10 },
  filterChip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceContainer,
    borderWidth: 1,
    borderColor: `${COLORS.outlineVariant}30`,
    minHeight: 40,
    justifyContent: 'center',
  },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterText: { fontSize: 10, fontWeight: '700', letterSpacing: 2, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase' },
  filterTextActive: { color: '#000000' },
  materialList: { padding: 24, gap: 16 },
  card: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: `${COLORS.outlineVariant}20`,
  },
  cardThumb: {
    height: 140,
    backgroundColor: COLORS.surfaceContainerHigh,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  thumbOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    backgroundColor: 'transparent',
  },
  aiBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: `${COLORS.primary}20`,
    borderWidth: 1,
    borderColor: `${COLORS.primary}40`,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  aiBadgeText: { fontSize: 9, fontWeight: '700', letterSpacing: 1, color: COLORS.primary, textTransform: 'uppercase' },
  cardBody: { padding: 20, gap: 8 },
  cardCode: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, color: COLORS.secondary, textTransform: 'uppercase' },
  cardTitle: { fontSize: 17, fontWeight: '800', color: COLORS.onSurface, letterSpacing: -0.3 },
  cardDesc: { fontSize: 13, color: COLORS.onSurfaceVariant, lineHeight: 20 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cardMetaText: { fontSize: 11, color: COLORS.onSurfaceVariant },
  cardMetaDot: { fontSize: 10, color: COLORS.onSurfaceVariant },
  initButton: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  initText: { fontSize: 11, fontWeight: '700', letterSpacing: 2, color: COLORS.primary, textTransform: 'uppercase' },
  emptyState: { alignItems: 'center', paddingTop: 64, gap: 12 },
  emptyText: { fontSize: 15, color: COLORS.onSurfaceVariant, textAlign: 'center' },
  emptyHint: { fontSize: 13, color: COLORS.onSurfaceVariant, textAlign: 'center', paddingHorizontal: 32, lineHeight: 20 },
});
