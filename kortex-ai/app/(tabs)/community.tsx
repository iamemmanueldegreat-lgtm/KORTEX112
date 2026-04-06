import React, { useState, useCallback, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  Pressable,
  Dimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, RADIUS } from '@/constants/colors';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type Category = 'All Units' | 'Engineering' | 'Pure Sciences' | 'General Reading' | 'Neuro-Linguistics';

const CATEGORIES: Category[] = ['All Units', 'Engineering', 'Pure Sciences', 'General Reading', 'Neuro-Linguistics'];

interface Community {
  id: string;
  title: string;
  description: string;
  category: Category;
  members: string;
  engagement?: string;
  isLarge?: boolean;
  isVertical?: boolean;
  isTextOnly?: boolean;
  hasStats?: boolean;
  imageColor: string;
  icon: string;
  actionLabel: string;
}

const COMMUNITIES: Community[] = [
  {
    id: '1',
    title: 'Quantum Computing Forge',
    description: 'Advanced exploration into superconducting qubits, quantum error correction, and algorithmic efficiency.',
    category: 'Engineering',
    members: '1.2K',
    isLarge: true,
    imageColor: COLORS.secondary,
    icon: 'memory',
    actionLabel: 'Join Forge',
  },
  {
    id: '2',
    title: 'Theoretical Physics Hub',
    description: 'Weekly reading sessions covering String Theory, Loop Quantum Gravity, and modern cosmological constants.',
    category: 'Pure Sciences',
    members: '842',
    isVertical: true,
    imageColor: COLORS.secondary,
    icon: 'science',
    actionLabel: 'Join Hub',
  },
  {
    id: '3',
    title: 'Modern Stoicism',
    description: 'Analyzing Marcus Aurelius and Seneca through the lens of modern digital productivity and focus.',
    category: 'General Reading',
    members: 'Active Now',
    isTextOnly: true,
    imageColor: COLORS.primary,
    icon: 'menu-book',
    actionLabel: 'Join',
  },
  {
    id: '4',
    title: 'Neural Architecture Lab',
    description: 'Mapping biological neural networks to artificial intelligence models. Cross-disciplinary studies between biology and CS students.',
    category: 'Neuro-Linguistics',
    members: '2.1K',
    isLarge: true,
    hasStats: true,
    engagement: '98%',
    imageColor: COLORS.secondary,
    icon: 'psychology',
    actionLabel: 'Request Entry',
  },
];

const RISING: { id: string; title: string; subtitle: string; icon: string; color: string }[] = [
  { id: '1', title: 'Fast Fourier Transforms', subtitle: '12 new members today', icon: 'bolt', color: COLORS.primary },
  { id: '2', title: 'Crispr Ethics Group', subtitle: 'Global discussion live', icon: 'biotech', color: COLORS.secondary },
  { id: '3', title: 'Brutalist Structures', subtitle: 'Weekly photo prompt', icon: 'architecture', color: COLORS.error },
  { id: '4', title: 'Robotics 101', subtitle: 'Curated by Kortex AI', icon: 'precision-manufacturing', color: COLORS.primary },
];

const CommunityCard = memo(({ item }: { item: Community }) => {
  const isLarge = item.isLarge;
  const isVertical = item.isVertical;
  const isTextOnly = item.isTextOnly;

  return (
    <Pressable
      style={[
        styles.communityCard,
        isLarge && styles.cardLarge,
        isVertical && styles.cardVertical,
        isTextOnly && styles.cardTextOnly,
      ]}
      accessibilityLabel={item.title}
      accessibilityRole="button"
    >
      {isTextOnly ? (
        <View style={styles.cardTextContent}>
          <View style={styles.cardTextHeader}>
            <MaterialIcons name={item.icon as any} size={20} color={COLORS.primary} />
            <Text style={styles.cardCategoryLabel}>{item.category.toUpperCase()}</Text>
          </View>
          <Text style={styles.cardTextTitle}>{item.title}</Text>
          <Text style={styles.cardTextDesc} numberOfLines={3}>{item.description}</Text>
          <View style={styles.cardTextFooter}>
            <Text style={styles.cardActiveLabel}>Active Now</Text>
            <View style={styles.cardAddButton}>
              <MaterialIcons name="add" size={18} color={COLORS.primary} />
            </View>
          </View>
        </View>
      ) : (
        <>
          {isVertical && (
            <View style={[styles.cardImagePlaceholder, { backgroundColor: `${item.imageColor}15` }]}>
              <MaterialIcons name={item.icon as any} size={48} color={`${item.imageColor}40`} />
              <View style={[styles.cardCategoryPill, { backgroundColor: `${COLORS.secondary}90` }]}>
                <Text style={styles.cardCategoryPillText}>{item.category}</Text>
              </View>
            </View>
          )}
          <View style={[styles.cardBody, isLarge && styles.cardBodyLarge]}>
            <View style={styles.cardBodyTop}>
              <View style={styles.cardTitleRow}>
                <Text style={[styles.cardTitle, isLarge && styles.cardTitleLarge]}>{item.title}</Text>
                <View style={styles.cardMembers}>
                  <MaterialIcons name="groups" size={14} color={COLORS.primary} />
                  <Text style={styles.cardMembersText}>{item.members}</Text>
                </View>
              </View>
              <Text style={styles.cardDesc} numberOfLines={3}>{item.description}</Text>
            </View>
            <View style={styles.cardFooter}>
              {isLarge && (
                <View style={styles.cardAvatars}>
                  <View style={[styles.cardAvatar, { backgroundColor: COLORS.surfaceContainerHighest }]} />
                  <View style={[styles.cardAvatar, { backgroundColor: COLORS.surfaceContainerHigh }]} />
                  <View style={[styles.cardAvatarCount, { backgroundColor: COLORS.surfaceContainerHighest }]}>
                    <Text style={styles.cardAvatarCountText}>+14</Text>
                  </View>
                </View>
              )}
              {item.hasStats && (
                <View style={styles.cardStat}>
                  <Text style={styles.cardStatValue}>{item.engagement}</Text>
                  <Text style={styles.cardStatLabel}>Engagement Rate</Text>
                </View>
              )}
              <Pressable
                style={[styles.cardJoinButton, !isLarge && styles.cardJoinText]}
                accessibilityLabel={item.actionLabel}
              >
                {isLarge ? (
                  <Text style={styles.cardJoinButtonText}>{item.actionLabel}</Text>
                ) : (
                  <>
                    <Text style={styles.cardJoinTextInner}>{item.actionLabel.toUpperCase()}</Text>
                    <MaterialIcons name="arrow-forward" size={14} color={COLORS.primary} />
                  </>
                )}
              </Pressable>
            </View>
          </View>
        </>
      )}
    </Pressable>
  );
});
CommunityCard.displayName = 'CommunityCard';

export default function CommunityScreen() {
  const [activeCategory, setActiveCategory] = useState<Category>('All Units');

  const filtered = activeCategory === 'All Units'
    ? COMMUNITIES
    : COMMUNITIES.filter((c) => c.category === activeCategory);

  const renderCategory = useCallback(
    ({ item }: { item: Category }) => (
      <Pressable
        onPress={() => setActiveCategory(item)}
        style={[styles.categoryChip, activeCategory === item && styles.categoryChipActive]}
        accessibilityLabel={item}
        accessibilityRole="radio"
        accessibilityState={{ checked: activeCategory === item }}
      >
        <Text style={[styles.categoryText, activeCategory === item && styles.categoryTextActive]}>
          {item.toUpperCase()}
        </Text>
      </Pressable>
    ),
    [activeCategory]
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <MaterialIcons name="groups" size={24} color={COLORS.primary} />
          <Text style={styles.headerTitle}>Collective</Text>
        </View>
        <Pressable style={styles.headerAction} hitSlop={8} accessibilityLabel="Search communities">
          <MaterialIcons name="search" size={22} color={COLORS.primary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.heroOverlay}>
            <Text style={styles.heroLabel}>DISCOVERY PROTOCOL v2.4</Text>
            <Text style={styles.heroTitle}>
              Discover The{'\n'}
              <Text style={styles.heroAccent}>Collective</Text>
            </Text>
            <Text style={styles.heroDesc}>
              High-performance study clusters built for precision engineering, pure sciences, and collaborative research.
            </Text>
          </View>
        </View>

        {/* Category Filter */}
        <FlatList
          data={CATEGORIES}
          renderItem={renderCategory}
          keyExtractor={(item) => item}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        />

        {/* Community Grid */}
        <View style={styles.grid}>
          {filtered.map((item) => (
            <CommunityCard key={item.id} item={item} />
          ))}
        </View>

        {/* Rising Collectives */}
        <View style={styles.risingSection}>
          <Text style={styles.risingLabel}>RAPID RISING COLLECTIVES</Text>
          <View style={styles.risingGrid}>
            {RISING.map((item) => (
              <Pressable
                key={item.id}
                style={[styles.risingCard, { borderLeftColor: item.color }]}
                accessibilityLabel={item.title}
              >
                <View style={[styles.risingIcon, { backgroundColor: `${item.color}15` }]}>
                  <MaterialIcons name={item.icon as any} size={22} color={item.color} />
                </View>
                <View>
                  <Text style={styles.risingTitle}>{item.title}</Text>
                  <Text style={styles.risingSubtitle}>{item.subtitle}</Text>
                </View>
              </Pressable>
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
    height: 64,
    borderBottomWidth: 1,
    borderBottomColor: `${COLORS.outlineVariant}15`,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerTitle: { fontSize: 20, fontWeight: '900', letterSpacing: -0.5, color: COLORS.primary, textTransform: 'uppercase' },
  headerAction: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingBottom: 100 },

  // Hero
  hero: {
    marginHorizontal: 24,
    marginTop: 24,
    marginBottom: 24,
    height: 200,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceContainerLow,
    overflow: 'hidden',
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
    justifyContent: 'center',
  },
  heroOverlay: { paddingHorizontal: 24, gap: 12 },
  heroLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 3, color: COLORS.primary, textTransform: 'uppercase' },
  heroTitle: { fontSize: 32, fontWeight: '900', letterSpacing: -1.5, color: COLORS.onSurface, lineHeight: 36 },
  heroAccent: { color: COLORS.primary },
  heroDesc: { fontSize: 14, color: COLORS.onSurfaceVariant, lineHeight: 20, maxWidth: 260 },

  // Categories
  categoryList: { paddingHorizontal: 24, gap: 12, marginBottom: 24 },
  categoryChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceContainer,
    borderWidth: 1,
    borderColor: `${COLORS.outlineVariant}30`,
    minHeight: 40,
    justifyContent: 'center',
  },
  categoryChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  categoryText: { fontSize: 9, fontWeight: '700', letterSpacing: 2, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase' },
  categoryTextActive: { color: '#000000' },

  // Grid
  grid: { paddingHorizontal: 24, gap: 16, marginBottom: 32 },
  communityCard: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: `${COLORS.outlineVariant}10`,
  },
  cardLarge: { flexDirection: 'row', minHeight: 180 },
  cardVertical: { minHeight: 280 },
  cardTextOnly: { minHeight: 180 },

  cardImagePlaceholder: {
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  cardCategoryPill: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  cardCategoryPillText: { fontSize: 9, fontWeight: '700', letterSpacing: 1.5, color: '#ffffff', textTransform: 'uppercase' },

  cardBody: { padding: 20, flex: 1, justifyContent: 'space-between' },
  cardBodyLarge: { padding: 24 },
  cardBodyTop: { gap: 12 },
  cardTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardTitle: { fontSize: 18, fontWeight: '800', color: COLORS.onSurface, flex: 1, letterSpacing: -0.3 },
  cardTitleLarge: { fontSize: 20 },
  cardMembers: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cardMembersText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  cardDesc: { fontSize: 13, color: COLORS.onSurfaceVariant, lineHeight: 20 },

  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 },
  cardAvatars: { flexDirection: 'row' },
  cardAvatar: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: COLORS.surfaceContainerLow, marginLeft: -8 },
  cardAvatarCount: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: COLORS.surfaceContainerLow, marginLeft: -8, justifyContent: 'center', alignItems: 'center' },
  cardAvatarCountText: { fontSize: 9, fontWeight: '700', color: COLORS.onSurfaceVariant },

  cardStat: { alignItems: 'center' },
  cardStatValue: { fontSize: 28, fontWeight: '900', letterSpacing: -1, color: COLORS.primary },
  cardStatLabel: { fontSize: 8, fontWeight: '700', letterSpacing: 2, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' },

  cardJoinButton: { backgroundColor: COLORS.primary, borderRadius: RADIUS.sm, paddingHorizontal: 24, paddingVertical: 10, minHeight: 40, justifyContent: 'center', alignItems: 'center' },
  cardJoinButtonText: { fontSize: 12, fontWeight: '900', letterSpacing: 1, color: '#000000', textTransform: 'uppercase' },
  cardJoinText: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cardJoinTextInner: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, color: COLORS.primary, textTransform: 'uppercase' },

  cardTextContent: { padding: 20, flex: 1, justifyContent: 'space-between' },
  cardTextHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  cardCategoryLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 2, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' },
  cardTextTitle: { fontSize: 18, fontWeight: '800', color: COLORS.onSurface, marginBottom: 8 },
  cardTextDesc: { fontSize: 13, color: COLORS.onSurfaceVariant, lineHeight: 20, marginBottom: 16 },
  cardTextFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardActiveLabel: { fontSize: 11, fontWeight: '700', color: COLORS.primary, textTransform: 'uppercase' },
  cardAddButton: { width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: COLORS.surfaceContainerHighest, justifyContent: 'center', alignItems: 'center' },

  // Rising
  risingSection: { paddingHorizontal: 24, marginBottom: 32 },
  risingLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 3, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: 16 },
  risingGrid: { gap: 12 },
  risingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: RADIUS.sm,
    padding: 14,
    borderLeftWidth: 2,
  },
  risingIcon: { width: 40, height: 40, borderRadius: RADIUS.sm, justifyContent: 'center', alignItems: 'center' },
  risingTitle: { fontSize: 13, fontWeight: '700', color: COLORS.onSurface },
  risingSubtitle: { fontSize: 10, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginTop: 2 },
});
