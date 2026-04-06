import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Animated,
  Dimensions,
  ViewToken,
} from 'react-native';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '@/constants/colors';
import { useAuthStore } from '@/store/authStore';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    icon: 'psychology' as const,
    tag: 'AI-POWERED',
    title: 'Your Personal\nAI Tutor',
    description:
      'Ask any question about your course materials and get instant, intelligent explanations tailored to your syllabus.',
    accentColor: COLORS.primary,
  },
  {
    id: '2',
    icon: 'cloud-upload' as const,
    tag: 'CLASS REPS',
    title: 'Upload Once,\nBenefit All',
    description:
      'Class representatives upload lecture notes and textbooks. Every student in the class benefits instantly.',
    accentColor: COLORS.secondary,
  },
  {
    id: '3',
    icon: 'quiz' as const,
    tag: 'INTERACTIVE',
    title: 'Quiz Yourself\nto Mastery',
    description:
      'AI-generated quizzes from your actual course materials. Track your progress and build streaks.',
    accentColor: COLORS.primary,
  },
  {
    id: '4',
    icon: 'groups' as const,
    tag: 'COMMUNITY',
    title: 'Study Together,\nGrow Together',
    description:
      'Join study groups, share resources, and collaborate with peers in real-time. Learning is better together.',
    accentColor: COLORS.secondary,
  },
  {
    id: '5',
    icon: 'note-add' as const,
    tag: 'NEURAL CAPTURE',
    title: 'Capture Every\nInsight',
    description:
      'Quick-capture notes, build your personal lexicon, and let AI surface connections you might have missed.',
    accentColor: COLORS.primary,
  },
];

export default function OnboardingScreen() {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const { session, role, needsOnboarding, completeOnboarding } = useAuthStore();

  const handleViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems[0]?.index !== null && viewableItems[0]?.index !== undefined) {
        setActiveIndex(viewableItems[0].index);
      }
    }
  ).current;

  const goNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: activeIndex + 1, animated: true });
    } else {
      if (needsOnboarding) {
        completeOnboarding();
      }
      if (session) {
        if (role === 'class_rep') {
          router.replace('/admin');
        } else {
          router.replace('/(tabs)/forge');
        }
      } else {
        router.replace('/auth/login');
      }
    }
  };

  const skip = () => {
    if (session) {
      if (role === 'class_rep') {
        router.replace('/admin');
      } else {
        router.replace('/(tabs)/forge');
      }
    } else {
      router.replace('/auth/login');
    }
  };

  const renderSlide = ({ item }: { item: (typeof SLIDES)[0] }) => (
    <View style={styles.slide}>
      {/* Ambient glow */}
      <View style={[styles.glow, { backgroundColor: item.accentColor }]} />

      {/* Icon */}
      <View style={[styles.iconContainer, { borderColor: `${item.accentColor}30` }]}>
        <View style={[styles.iconBg, { backgroundColor: `${item.accentColor}15` }]}>
          <MaterialIcons name={item.icon as any} size={48} color={item.accentColor} />
        </View>
      </View>

      {/* Tag */}
      <Text style={[styles.tag, { color: item.accentColor }]}>{item.tag}</Text>

      {/* Title */}
      <Text style={styles.title}>{item.title}</Text>

      {/* Description */}
      <Text style={styles.description}>{item.description}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>KORTEX</Text>
        <Pressable
          onPress={skip}
          style={styles.skipButton}
          accessibilityLabel="Skip onboarding"
          accessibilityRole="button"
          hitSlop={16}
        >
          <Text style={styles.skipText}>SKIP</Text>
        </Pressable>
      </View>

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={renderSlide}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={handleViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        style={styles.flatList}
      />

      {/* Footer */}
      <View style={styles.footer}>
        {/* Dots */}
        <View style={styles.dotsRow}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === activeIndex ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>

        {/* CTA */}
        <Pressable
          onPress={goNext}
          style={({ pressed }) => [styles.ctaButton, pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] }]}
          accessibilityLabel={activeIndex === SLIDES.length - 1 ? 'Get Started' : 'Next slide'}
          accessibilityRole="button"
        >
          <LinearGradient
            colors={['#f4ffc6', '#D4FF00']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.ctaGradient}
          >
            <Text style={styles.ctaText}>
              {activeIndex === SLIDES.length - 1 ? 'GET STARTED' : 'NEXT'}
            </Text>
            <MaterialIcons
              name={activeIndex === SLIDES.length - 1 ? 'bolt' : 'arrow-forward'}
              size={20}
              color="#000000"
            />
          </LinearGradient>
        </Pressable>

        {!session && (
          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <Pressable onPress={() => router.replace('/auth/login')} hitSlop={8}>
              <Text style={styles.loginLink}>Log In</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 16,
  },
  logo: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -1,
    color: COLORS.primary,
    textTransform: 'uppercase',
  },
  skipButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 48,
    justifyContent: 'center',
  },
  skipText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    color: COLORS.onSurfaceVariant,
    textTransform: 'uppercase',
  },
  flatList: { flex: 1 },
  slide: {
    width,
    paddingHorizontal: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    top: '10%',
    width: 200,
    height: 200,
    borderRadius: 100,
    opacity: 0.06,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 32,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  iconBg: {
    width: 96,
    height: 96,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tag: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginBottom: 16,
  },
  title: {
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: -1.5,
    color: COLORS.onSurface,
    textAlign: 'center',
    lineHeight: 44,
    marginBottom: 20,
  },
  description: {
    fontSize: 16,
    fontWeight: '400',
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 26,
    maxWidth: 300,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 48,
    gap: 24,
    alignItems: 'center',
  },
  dotsRow: { flexDirection: 'row', gap: 8 },
  dot: { height: 4, borderRadius: 2 },
  dotActive: { width: 24, backgroundColor: COLORS.primary },
  dotInactive: { width: 8, backgroundColor: COLORS.outlineVariant },
  ctaButton: { width: '100%', borderRadius: 14, overflow: 'hidden' },
  ctaGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 18,
    minHeight: 56,
  },
  ctaText: {
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 3,
    color: '#000000',
    textTransform: 'uppercase',
  },
  loginRow: { flexDirection: 'row', alignItems: 'center' },
  loginText: { fontSize: 13, color: COLORS.onSurfaceVariant },
  loginLink: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    textDecorationLine: 'underline',
  },
});
