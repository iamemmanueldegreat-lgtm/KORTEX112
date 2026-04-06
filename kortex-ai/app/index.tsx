import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '@/constants/colors';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
  const glowAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    // Entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 60,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Pulsing glow
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.2, 0.5],
  });

  return (
    <View style={styles.container}>
      {/* Ambient glow blobs */}
      <Animated.View style={[styles.glowBlobTop, { opacity: glowOpacity }]} />
      <Animated.View style={[styles.glowBlobBottom, { opacity: glowOpacity }]} />

      {/* Dot grid overlay */}
      <View style={styles.dotGrid} />

      {/* Content */}
      <Animated.View
        style={[styles.content, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}
      >
        {/* Brand icon */}
        <View style={styles.iconRow}>
          <View style={styles.iconBox}>
            <MaterialIcons name="bolt" size={28} color="#000000" />
          </View>
          <View style={styles.divider} />
          <Text style={styles.versionText}>SYSTEM v4.0.2</Text>
        </View>

        {/* Hero text */}
        <Text style={styles.heroText}>
          KORTEX{' '}
          <Text style={styles.heroAccent}>AI</Text>
        </Text>

        {/* Tagline */}
        <Text style={styles.tagline}>
          Your Syllabus,{' '}
          <Text style={styles.taglineAccent}>Supercharged.</Text>
        </Text>

        {/* Feature pills */}
        <View style={styles.pillsRow}>
          {['Precision Logic', 'Neural Recall', 'Bento Architecture'].map((label) => (
            <View key={label} style={styles.pill}>
              <Text style={styles.pillText}>{label}</Text>
            </View>
          ))}
        </View>
      </Animated.View>

      {/* CTA */}
      <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
        <Pressable
          style={({ pressed }) => [styles.ctaButton, pressed && styles.ctaPressed]}
          onPress={() => router.push('/onboarding')}
          accessibilityLabel="Get Started with Kortex AI"
          accessibilityRole="button"
        >
          <LinearGradient
            colors={['#f4ffc6', '#D4FF00']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.ctaGradient}
          >
            <Text style={styles.ctaText}>GET STARTED</Text>
            <MaterialIcons name="arrow-forward" size={20} color="#000000" />
          </LinearGradient>
        </Pressable>
        <Text style={styles.footerNote}>ENTERPRISE GRADE LEARNING INFRASTRUCTURE</Text>
      </Animated.View>

      {/* Left kinetic bar */}
      <View style={styles.leftBar}>
        <View style={[styles.leftBarSegment, { height: '25%', backgroundColor: COLORS.primary }]} />
        <View style={[styles.leftBarSegment, { height: '16%', backgroundColor: COLORS.secondary }]} />
        <View style={[styles.leftBarSegment, { height: '50%', backgroundColor: COLORS.outlineVariant }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  glowBlobTop: {
    position: 'absolute',
    top: -80,
    left: -80,
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: COLORS.primary,
    opacity: 0.08,
    // RN doesn't have blur natively — use opacity for glow effect
  },
  glowBlobBottom: {
    position: 'absolute',
    top: '50%',
    right: -120,
    width: 500,
    height: 500,
    borderRadius: 250,
    backgroundColor: COLORS.secondary,
    opacity: 0.04,
  },
  dotGrid: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.03,
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 24,
    maxWidth: 400,
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  iconBox: {
    width: 48,
    height: 48,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 10,
  },
  divider: {
    width: 48,
    height: 2,
    backgroundColor: COLORS.outlineVariant,
    opacity: 0.3,
  },
  versionText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 3,
    color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase',
  },
  heroText: {
    fontSize: 72,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: -3,
    lineHeight: 72,
    textAlign: 'center',
    marginBottom: 20,
  },
  heroAccent: {
    color: COLORS.primary,
    fontStyle: 'italic',
  },
  tagline: {
    fontSize: 20,
    fontWeight: '500',
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: 48,
  },
  taglineAccent: {
    color: '#ffffff',
    textDecorationLine: 'underline',
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  pillText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    color: '#ffffff',
    textTransform: 'uppercase',
  },
  footer: {
    position: 'absolute',
    bottom: 64,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  ctaButton: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 32,
  },
  ctaPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },
  ctaGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 18,
    paddingHorizontal: 32,
    minHeight: 56,
  },
  ctaText: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 3,
    color: '#000000',
    textTransform: 'uppercase',
  },
  footerNote: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 3,
    color: 'rgba(255,255,255,0.3)',
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  leftBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    justifyContent: 'flex-end',
    paddingBottom: 48,
    gap: 2,
    opacity: 0.2,
  },
  leftBarSegment: {
    width: 4,
  },
});
