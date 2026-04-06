import React, { useState, useCallback, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Animated,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/colors';

const QUIZ_DATA = [
  {
    id: 'q1',
    question: 'Which data structure follows the LIFO (Last In, First Out) principle?',
    options: ['Queue', 'Stack', 'Linked List', 'Binary Tree'],
    correctIndex: 1,
    insight: 'Excellent! A Stack works like a stack of plates — the last one you put on top is the first one you\'ll take off. Think: undo operations, browser back button.',
  },
  {
    id: 'q2',
    question: 'What is the time complexity of searching in a balanced Binary Search Tree?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    correctIndex: 1,
    insight: 'Correct! O(log n) because each comparison eliminates half the remaining nodes. This is why balanced BSTs are powerful for search operations.',
  },
  {
    id: 'q3',
    question: 'Which sorting algorithm has the best average-case performance?',
    options: ['Bubble Sort', 'Selection Sort', 'Quick Sort', 'Insertion Sort'],
    correctIndex: 2,
    insight: 'Right! Quick Sort averages O(n log n) by partitioning around a pivot. It\'s often faster in practice than other O(n log n) algorithms due to cache efficiency.',
  },
];

interface QuizOption { id: string; label: string; text: string }
interface QuizQuestion {
  id: string; question: string; options: string[];
  correctIndex: number; insight: string;
}

type AnswerState = 'none' | 'correct' | 'wrong';

const OptionCard = memo(({
  option, isSelected, answerState, isCorrect, onSelect,
}: {
  option: QuizOption; isSelected: boolean; answerState: AnswerState;
  isCorrect: boolean; onSelect: () => void;
}) => {
  const showResult = answerState !== 'none';
  const borderColor =
    showResult && isCorrect
      ? COLORS.primary
      : showResult && isSelected && !isCorrect
      ? COLORS.error
      : isSelected
      ? COLORS.primary
      : `${COLORS.outlineVariant}30`;

  const bgColor =
    showResult && isCorrect
      ? `${COLORS.primary}15`
      : showResult && isSelected && !isCorrect
      ? `${COLORS.error}10`
      : isSelected
      ? `${COLORS.primary}10`
      : COLORS.surfaceContainer;

  return (
    <Pressable
      onPress={onSelect}
      disabled={answerState !== 'none'}
      style={({ pressed }) => [
        styles.optionCard,
        { borderColor, backgroundColor: bgColor },
        pressed && answerState === 'none' && { transform: [{ scale: 0.98 }] },
      ]}
      accessibilityLabel={`Option ${option.label}: ${option.text}`}
      accessibilityRole="radio"
      accessibilityState={{ checked: isSelected }}
    >
      <View style={[
        styles.optionLabel,
        isSelected || (showResult && isCorrect) ? styles.optionLabelActive : null,
      ]}>
        <Text style={[
          styles.optionLabelText,
          isSelected || (showResult && isCorrect) ? styles.optionLabelTextActive : null,
        ]}>
          {option.label}
        </Text>
      </View>
      <Text style={styles.optionText}>{option.text}</Text>
      {showResult && isCorrect && (
        <MaterialIcons name="check-circle" size={20} color={COLORS.primary} />
      )}
      {showResult && isSelected && !isCorrect && (
        <MaterialIcons name="cancel" size={20} color={COLORS.error} />
      )}
    </Pressable>
  );
});
OptionCard.displayName = 'OptionCard';

export default function QuizScreen() {
  const { courseId, courseTitle } = useLocalSearchParams<{ courseId: string; courseTitle?: string }>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answerState, setAnswerState] = useState<AnswerState>('none');
  const [score, setScore] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);
  const progressAnim = useState(new Animated.Value(0))[0];

  const current = QUIZ_DATA[currentIndex];
  const total = QUIZ_DATA.length;

  const handleSelectOption = (index: number) => {
    if (answerState !== 'none') return;
    setSelectedOption(index);
    const isCorrect = index === current.correctIndex;
    setAnswerState(isCorrect ? 'correct' : 'wrong');
    if (isCorrect) setScore((s) => s + 1);
    Haptics.notificationAsync(
      isCorrect ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error
    );
  };

  const goNext = () => {
    if (currentIndex < total - 1) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setAnswerState('none');
      Animated.timing(progressAnim, {
        toValue: (currentIndex + 1) / (total - 1),
        duration: 300,
        useNativeDriver: false,
      }).start();
    } else {
      setQuizComplete(true);
    }
  };

  const options: QuizOption[] = current.options.map((text, i) => ({
    id: `opt-${i}`,
    label: ['A', 'B', 'C', 'D'][i],
    text,
  }));

  const renderOption = useCallback(
    ({ item, index }: { item: QuizOption; index: number }) => (
      <OptionCard
        option={item}
        isSelected={selectedOption === index}
        answerState={answerState}
        isCorrect={index === current.correctIndex}
        onSelect={() => handleSelectOption(index)}
      />
    ),
    [selectedOption, answerState, current.correctIndex]
  );

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityLabel="Exit quiz"
          accessibilityRole="button"
          hitSlop={8}
        >
          <MaterialIcons name="close" size={22} color={COLORS.onSurfaceVariant} />
        </Pressable>
        <View style={styles.headerCenter}>
          <MaterialIcons name="bolt" size={18} color={COLORS.primary} />
          <Text style={styles.headerTitle}>QUIZ SESSION</Text>
        </View>
        <Text style={styles.scoreText}>{score}/{currentIndex + (answerState !== 'none' ? 1 : 0)}</Text>
      </View>

      {/* Progress */}
      <View style={styles.progressSection}>
        <View style={styles.progressLabelRow}>
          <Text style={styles.moduleLabel}>Module: {courseTitle ?? 'General'}</Text>
          <Text style={styles.questionCounter}>Question {currentIndex + 1} of {total}</Text>
        </View>
        <View style={styles.progressBar}>
          <Animated.View style={[styles.progressFill, { width: `${((currentIndex) / total) * 100}%` }]} />
        </View>
      </View>

      {/* Question */}
      <View style={styles.questionSection}>
        <Text style={styles.questionText}>{current.question}</Text>
      </View>

      {/* Options */}
      <FlatList
        data={options}
        renderItem={renderOption}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.optionsList}
        scrollEnabled={false}
      />

      {/* AI Insight */}
      {answerState !== 'none' && (
        <View style={styles.insightCard}>
          <View style={styles.insightRow}>
            <MaterialIcons name="bolt" size={18} color={COLORS.primary} />
            <Text style={styles.insightLabel}>AI TUTOR INSIGHT</Text>
          </View>
          <Text style={styles.insightText}>{current.insight}</Text>
        </View>
      )}

      {/* Action */}
      <View style={styles.footer}>
        {answerState !== 'none' && (
          <Pressable
            onPress={goNext}
            style={({ pressed }) => [styles.nextButton, pressed && { opacity: 0.88, transform: [{ scale: 0.97 }] }]}
            accessibilityLabel={currentIndex < total - 1 ? 'Next question' : 'Finish quiz'}
            accessibilityRole="button"
          >
            <Text style={styles.nextButtonText}>
              {currentIndex < total - 1 ? 'NEXT QUESTION' : 'FINISH QUIZ'}
            </Text>
            <MaterialIcons name="arrow-forward" size={20} color="#000000" />
          </Pressable>
        )}
      </View>

      {/* Quiz Complete Overlay */}
      {quizComplete && (
        <View style={styles.completeOverlay}>
          <View style={styles.completeCard}>
            <View style={styles.completeIconBox}>
              <MaterialIcons name="emoji-events" size={48} color={COLORS.primary} />
            </View>
            <Text style={styles.completeTitle}>Quiz Complete!</Text>
            <Text style={styles.completeScore}>
              {score} / {total}
            </Text>
            <Text style={styles.completeMessage}>
              {score === total
                ? 'Perfect score! You\'ve mastered this topic.'
                : score >= total * 0.6
                ? 'Good job! Review the topics you missed and try again.'
                : 'Keep studying! Review the material and retake the quiz.'}
            </Text>
            <View style={styles.completeActions}>
              <Pressable
                onPress={() => router.replace({ pathname: '/material/[materialId]' as any, params: { materialId: courseId } })}
                style={({ pressed }) => [styles.completeBtn, pressed && { opacity: 0.85 }]}
                accessibilityLabel="Back to material"
              >
                <MaterialIcons name="menu-book" size={18} color={COLORS.primary} />
                <Text style={styles.completeBtnText}>Back to Material</Text>
              </Pressable>
              <Pressable
                onPress={() => router.replace('/(tabs)/pulse')}
                style={({ pressed }) => [styles.completeBtn, styles.completeBtnSecondary, pressed && { opacity: 0.85 }]}
                accessibilityLabel="Back to library"
              >
                <Text style={styles.completeBtnTextSecondary}>Library</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    height: 60,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(99,102,241,0.1)',
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  backButton: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerTitle: { fontSize: 14, fontWeight: '700', letterSpacing: 2, color: COLORS.primary, textTransform: 'uppercase' },
  scoreText: { fontSize: 13, fontWeight: '700', color: COLORS.onSurfaceVariant },
  progressSection: { paddingHorizontal: 24, paddingVertical: 20, gap: 10 },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between' },
  moduleLabel: { fontSize: 11, color: COLORS.onSurfaceVariant, letterSpacing: 0.5 },
  questionCounter: { fontSize: 11, fontWeight: '700', color: COLORS.primary, letterSpacing: 0.5 },
  progressBar: { height: 6, backgroundColor: COLORS.surfaceContainerHighest, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 3, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 6 },
  questionSection: { paddingHorizontal: 24, marginBottom: 24 },
  questionText: { fontSize: 22, fontWeight: '900', color: COLORS.onSurface, letterSpacing: -0.5, lineHeight: 30 },
  optionsList: { paddingHorizontal: 24, gap: 12 },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 18,
    borderRadius: 14,
    borderWidth: 1.5,
    minHeight: 62,
  },
  optionLabel: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceContainerHighest,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionLabelActive: { backgroundColor: `${COLORS.primary}25` },
  optionLabelText: { fontSize: 14, fontWeight: '700', color: COLORS.onSurfaceVariant },
  optionLabelTextActive: { color: COLORS.primary },
  optionText: { flex: 1, fontSize: 16, fontWeight: '500', color: COLORS.onSurface },
  insightCard: {
    marginHorizontal: 24,
    marginTop: 20,
    backgroundColor: `${COLORS.surfaceContainerHighest}90`,
    borderRadius: 14,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
    gap: 8,
  },
  insightRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  insightLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 2, color: COLORS.primary, textTransform: 'uppercase' },
  insightText: { fontSize: 13, color: COLORS.onSurfaceVariant, lineHeight: 20 },
  footer: { paddingHorizontal: 24, paddingTop: 20 },
  nextButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    minHeight: 56,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  nextButtonText: { fontSize: 14, fontWeight: '900', letterSpacing: 2, color: '#000000', textTransform: 'uppercase' },
  completeOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  completeCard: {
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    gap: 16,
    width: '100%',
  },
  completeIconBox: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: `${COLORS.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  completeTitle: { fontSize: 24, fontWeight: '900', color: COLORS.onSurface, letterSpacing: -0.5 },
  completeScore: { fontSize: 48, fontWeight: '900', color: COLORS.primary, letterSpacing: -2 },
  completeMessage: { fontSize: 14, color: COLORS.onSurfaceVariant, textAlign: 'center', lineHeight: 22 },
  completeActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  completeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: `${COLORS.primary}15`,
    borderWidth: 1,
    borderColor: `${COLORS.primary}30`,
    minHeight: 48,
  },
  completeBtnSecondary: { backgroundColor: COLORS.surfaceContainerHighest, borderColor: `${COLORS.outlineVariant}20` },
  completeBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  completeBtnTextSecondary: { fontSize: 13, fontWeight: '700', color: COLORS.onSurface },
});
