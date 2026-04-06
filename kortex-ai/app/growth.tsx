import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, RADIUS } from '@/constants/colors';
import { router } from 'expo-router';

const SKILL_NODES = [
  { id: '1', label: 'Neural Logic', icon: 'psychology', progress: 65, change: '+12%', color: COLORS.secondary },
  { id: '2', label: 'Data Synthesis', icon: 'database', progress: 42, change: '+8%', color: COLORS.primary },
  { id: '3', label: 'System Design', icon: 'dynamic-feed', progress: 88, change: 'Stable', color: COLORS.onSurfaceVariant },
  { id: '4', label: 'Rapid Prototyping', icon: 'terminal', progress: 30, change: '+24%', color: COLORS.secondary },
];

export default function GrowthScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
            hitSlop={8}
            accessibilityLabel="Go back"
          >
            <MaterialIcons name="arrow-back" size={24} color={COLORS.primary} />
          </Pressable>
          <View>
            <Text style={styles.headerLabel}>Performance Analytics</Text>
            <Text style={styles.headerTitle}>Growth Engine</Text>
          </View>
        </View>
        <View style={styles.rankBadge}>
          <Text style={styles.rankLabel}>Session Rank</Text>
          <Text style={styles.rankValue}>Elite Tier</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Knowledge Pulse Chart */}
        <View style={styles.pulseCard}>
          <View style={styles.pulseHeader}>
            <View>
              <Text style={styles.pulseTitle}>Knowledge Pulse</Text>
              <Text style={styles.pulseSubtitle}>Real-time synaptic retention mapping</Text>
            </View>
            <View style={styles.pulseIndicator}>
              <View style={styles.pulseDot} />
              <Text style={styles.pulseIndicatorText}>Active Gain</Text>
            </View>
          </View>

          {/* SVG-like chart using bars */}
          <View style={styles.chartArea}>
            <View style={styles.chartGrid}>
              <View style={styles.gridLine} />
              <View style={styles.gridLine} />
              <View style={styles.gridLine} />
            </View>
            <View style={styles.chartBars}>
              {[120, 90, 140, 100, 60, 130, 40].map((h, i) => (
                <View key={i} style={styles.chartBarWrapper}>
                  <View
                    style={[
                      styles.chartBar,
                      { height: h },
                      i === 6 && styles.chartBarActive,
                    ]}
                  />
                </View>
              ))}
            </View>
            <View style={styles.chartLabels}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <Text key={d} style={styles.chartLabelText}>{d}</Text>
              ))}
            </View>
          </View>
        </View>

        {/* Knowledge Gain + Weekly Focus */}
        <View style={styles.statsRow}>
          <View style={styles.gainCard}>
            <Text style={styles.gainLabel}>Knowledge Gain</Text>
            <View style={styles.gainValueRow}>
              <Text style={styles.gainValue}>84%</Text>
              <MaterialIcons name="trending-up" size={28} color="#000000" />
            </View>
            <Text style={styles.gainDesc}>You've surpassed 92% of students in Cognitive Architecture this week.</Text>
          </View>
          <View style={styles.focusCard}>
            <Text style={styles.focusLabel}>Weekly Focus</Text>
            <View style={styles.focusRow}>
              <View style={styles.focusRing}>
                <Text style={styles.focusRingText}>81%</Text>
              </View>
              <View>
                <Text style={styles.focusMinutes}>1,240</Text>
                <Text style={styles.focusMinutesLabel}>Minutes studied</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Skill Nodes */}
        <View style={styles.skillSection}>
          <View style={styles.skillGrid}>
            {SKILL_NODES.map((node) => (
              <View key={node.id} style={styles.skillCard}>
                <View style={styles.skillHeader}>
                  <MaterialIcons name={node.icon as any} size={22} color={node.color} />
                  <Text style={[styles.skillChange, { color: node.change === 'Stable' ? COLORS.onSurfaceVariant : COLORS.primary }]}>
                    {node.change}
                  </Text>
                </View>
                <Text style={styles.skillName}>{node.label}</Text>
                <View style={styles.skillBarBg}>
                  <View style={[styles.skillBarFill, { width: `${node.progress}%`, backgroundColor: node.color }]} />
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Motivational Insight */}
        <View style={styles.motivationCard}>
          <View style={styles.motivationIcon}>
            <MaterialIcons name="workspace-premium" size={32} color={COLORS.primary} />
          </View>
          <View style={styles.motivationText}>
            <Text style={styles.motivationTitle}>Architecting Your Potential</Text>
            <Text style={styles.motivationDesc}>
              Your performance in <Text style={styles.motivationHighlight}>Recursive Thinking</Text> is in the top 0.5% globally. Keep this momentum to unlock the <Text style={styles.motivationAccent}>Quantum Specialist</Text> certification by next Friday.
            </Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.motivationButton, pressed && { opacity: 0.85 }]}
            accessibilityLabel="Launch next sprint"
          >
            <Text style={styles.motivationButtonText}>Launch Next Sprint</Text>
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
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
    gap: 16,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  backButton: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  headerLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 2, color: COLORS.primary, textTransform: 'uppercase', marginBottom: 4 },
  headerTitle: { fontSize: 28, fontWeight: '900', letterSpacing: -1, color: COLORS.onSurface },
  rankBadge: {
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: RADIUS.sm,
    borderLeftWidth: 2,
    borderLeftColor: COLORS.secondary,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  rankLabel: { fontSize: 9, color: COLORS.onSurfaceVariant, textTransform: 'uppercase', letterSpacing: 1.5 },
  rankValue: { fontSize: 14, fontWeight: '700', color: COLORS.onSurface },
  scrollContent: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 100, gap: 20 },

  // Pulse Chart
  pulseCard: {
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: RADIUS.lg,
    padding: 24,
    overflow: 'hidden',
  },
  pulseHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 },
  pulseTitle: { fontSize: 20, fontWeight: '800', color: COLORS.onSurface, letterSpacing: -0.5 },
  pulseSubtitle: { fontSize: 12, color: COLORS.onSurfaceVariant, marginTop: 4 },
  pulseIndicator: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pulseDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.primary },
  pulseIndicatorText: { fontSize: 9, fontWeight: '700', letterSpacing: 1.5, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase' },
  chartArea: { height: 180, position: 'relative' },
  chartGrid: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 24, justifyContent: 'space-between' },
  gridLine: { height: 1, backgroundColor: 'rgba(255,255,255,0.03)' },
  chartBars: { flexDirection: 'row', alignItems: 'flex-end', height: '100%', paddingBottom: 24, gap: 8 },
  chartBarWrapper: { flex: 1, justifyContent: 'flex-end' },
  chartBar: { height: 40, backgroundColor: `${COLORS.primary}30`, borderRadius: 2 },
  chartBarActive: { backgroundColor: COLORS.primary },
  chartLabels: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between' },
  chartLabelText: { fontSize: 9, fontWeight: '700', letterSpacing: 1.5, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' },

  // Stats Row
  statsRow: { flexDirection: 'row', gap: 12 },
  gainCard: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: 24,
    gap: 12,
  },
  gainLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 2, color: 'rgba(0,0,0,0.5)', textTransform: 'uppercase' },
  gainValueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  gainValue: { fontSize: 48, fontWeight: '900', letterSpacing: -2, color: '#000000', fontStyle: 'italic' },
  gainDesc: { fontSize: 12, color: 'rgba(0,0,0,0.6)', lineHeight: 18 },
  focusCard: {
    flex: 1,
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: RADIUS.lg,
    padding: 24,
    borderWidth: 1,
    borderColor: `${COLORS.outlineVariant}10`,
    gap: 16,
  },
  focusLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 2, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' },
  focusRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  focusRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 4,
    borderColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  focusRingText: { fontSize: 16, fontWeight: '700', color: COLORS.onSurface },
  focusMinutes: { fontSize: 24, fontWeight: '700', color: COLORS.onSurface },
  focusMinutesLabel: { fontSize: 12, color: COLORS.onSurfaceVariant },

  // Skill Nodes
  skillSection: { gap: 12 },
  skillGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  skillCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.sm,
    padding: 16,
    gap: 12,
  },
  skillHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  skillChange: { fontSize: 9, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase' },
  skillName: { fontSize: 14, fontWeight: '700', color: COLORS.onSurface },
  skillBarBg: { height: 4, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 2, overflow: 'hidden' },
  skillBarFill: { height: '100%', borderRadius: 2 },

  // Motivation
  motivationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(26,25,25,0.4)',
    borderRadius: RADIUS.lg,
    padding: 24,
    borderWidth: 1,
    borderColor: `${COLORS.outlineVariant}10`,
    gap: 16,
  },
  motivationIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.surfaceContainerHighest,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: `${COLORS.primary}20`,
  },
  motivationText: { flex: 1, gap: 8 },
  motivationTitle: { fontSize: 18, fontWeight: '800', color: COLORS.onSurface },
  motivationDesc: { fontSize: 13, color: COLORS.onSurfaceVariant, lineHeight: 20 },
  motivationHighlight: { color: '#ffffff', fontWeight: '600' },
  motivationAccent: { color: COLORS.primary, fontWeight: '600' },
  motivationButton: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 24,
    paddingVertical: 14,
    minHeight: 48,
    justifyContent: 'center',
    alignSelf: 'center',
  },
  motivationButtonText: { fontSize: 12, fontWeight: '900', letterSpacing: 1, color: '#000000', textTransform: 'uppercase' },
});
