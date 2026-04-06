import React, { useEffect, useRef, useCallback, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/colors';
import { useChatStore } from '@/store/chatStore';
import { useAuthStore } from '@/store/authStore';
import type { AIMessage } from '@/lib/ai';

const SUGGESTIONS = ['Explain again', 'Give me an example', 'Time Complexity?'];

// Memoized chat bubble — prevents all bubbles re-rendering on each new message
const ChatBubble = memo(({ message }: { message: AIMessage }) => {
  const isUser = message.role === 'user';
  return (
    <View style={[styles.bubbleRow, isUser ? styles.bubbleRowUser : styles.bubbleRowAI]}>
      <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAI]}>
        {!isUser && (
          <View style={styles.aiHeader}>
            <MaterialIcons name="bolt" size={14} color={COLORS.primary} />
            <Text style={styles.aiHeaderText}>KORTEX ANALYSIS</Text>
          </View>
        )}
        <Text style={styles.bubbleText}>{message.content}</Text>
      </View>
      <Text style={styles.timestamp}>
        {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </Text>
    </View>
  );
});
ChatBubble.displayName = 'ChatBubble';

// Typing indicator
const TypingIndicator = memo(() => {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animate = (dot: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 300, useNativeDriver: true }),
          Animated.delay(600),
        ])
      ).start();
    animate(dot1, 0);
    animate(dot2, 200);
    animate(dot3, 400);
  }, []);

  return (
    <View style={styles.bubbleRow}>
      <View style={[styles.bubble, styles.bubbleAI, styles.typingBubble]}>
        {[dot1, dot2, dot3].map((dot, i) => (
          <Animated.View
            key={i}
            style={[styles.typingDot, { opacity: dot, transform: [{ translateY: dot.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) }] }]}
          />
        ))}
      </View>
    </View>
  );
});
TypingIndicator.displayName = 'TypingIndicator';

export default function TutorScreen() {
  const { materialId, chapterTitle, chapterId } = useLocalSearchParams<{ materialId: string; chapterTitle?: string; chapterId?: string }>();
  const flatListRef = useRef<FlatList>(null);
  const [inputText, setInputText] = React.useState('');
  const { messages, isTyping, sendMessage, addSuggestion, initSession } = useChatStore();
  const { user } = useAuthStore();

  useEffect(() => {
    if (materialId && user) {
      initSession(materialId, user.id);
    }
  }, [materialId, user]);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages, isTyping]);

  const handleSend = useCallback(async () => {
    const text = inputText.trim();
    if (!text) return;
    setInputText('');
    await sendMessage(text);
  }, [inputText, sendMessage]);

  const handleQuiz = useCallback(() => {
    router.push({
      pathname: '/quiz/[courseId]',
      params: { courseId: materialId, courseTitle: chapterTitle ?? materialId },
    });
  }, [materialId, chapterTitle]);

  const renderMessage = useCallback(
    ({ item }: { item: AIMessage }) => <ChatBubble message={item} />,
    []
  );
  const keyExtractor = useCallback((_: AIMessage, i: number) => i.toString(), []);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
            accessibilityLabel="Go back"
            accessibilityRole="button"
            hitSlop={8}
          >
            <View style={styles.backIconBox}>
              <MaterialIcons name="arrow-back" size={20} color={COLORS.primary} />
            </View>
          </Pressable>
          <View>
            {chapterTitle && <Text style={styles.chapterLabel}>{chapterTitle}</Text>}
            <Text style={styles.headerTitle}>KORTEX</Text>
            <View style={styles.aiStatus}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>AI ACTIVE</Text>
            </View>
          </View>
        </View>
        <Pressable
          onPress={handleQuiz}
          style={styles.quizButton}
          accessibilityLabel="Take quiz on this topic"
        >
          <MaterialIcons name="quiz" size={20} color={COLORS.primary} />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={keyExtractor}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <MaterialIcons name="auto-awesome" size={48} color={`${COLORS.primary}40`} />
              <Text style={styles.emptyChatTitle}>
                {chapterTitle ? `Studying: ${chapterTitle}` : 'Ask Kortex Anything'}
              </Text>
              <Text style={styles.emptyChatSub}>
                {chapterTitle
                  ? `Ask me anything about ${chapterTitle}. I'll explain concepts, give examples, or quiz you.`
                  : 'Questions about your course materials? Concepts you need explained? I\'ve got you.'}
              </Text>
            </View>
          }
          ListFooterComponent={isTyping ? <TypingIndicator /> : null}
        />

        {/* Input area */}
        <View style={styles.inputArea}>
          {/* Suggestion chips */}
          <FlatList
            data={SUGGESTIONS}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => addSuggestion(item)}
                style={({ pressed }) => [styles.chip, pressed && { opacity: 0.7 }]}
                accessibilityLabel={item}
                accessibilityRole="button"
              >
                <Text style={styles.chipText}>{item}</Text>
              </Pressable>
            )}
            keyExtractor={(item) => item}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          />

          {/* Text input bar */}
          <View style={styles.inputBar}>
            <Pressable style={styles.micButton} accessibilityLabel="Voice input" accessibilityRole="button">
              <MaterialIcons name="mic" size={22} color={COLORS.onSurfaceVariant} />
            </Pressable>
            <TextInput
              style={styles.textInput}
              placeholder="Ask Kortex anything..."
              placeholderTextColor={COLORS.outline}
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
              onSubmitEditing={handleSend}
              returnKeyType="send"
              blurOnSubmit={false}
              accessibilityLabel="Message input"
            />
            <Pressable
              onPress={handleSend}
              disabled={isTyping || !inputText.trim()}
              style={({ pressed }) => [
                styles.sendButton,
                (isTyping || !inputText.trim()) && styles.sendButtonDisabled,
                pressed && { transform: [{ scale: 0.9 }] },
              ]}
              accessibilityLabel="Send message"
              accessibilityRole="button"
            >
              {isTyping ? (
                <ActivityIndicator size="small" color="#000000" />
              ) : (
                <MaterialIcons name="send" size={20} color="#000000" />
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    height: 64,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(99,102,241,0.1)',
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backButton: { minWidth: 48, minHeight: 48, justifyContent: 'center', alignItems: 'center' },
  backIconBox: { backgroundColor: COLORS.surfaceContainerHigh, borderRadius: 10, padding: 8 },
  chapterLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 1.5, color: COLORS.secondary, textTransform: 'uppercase' },
  headerTitle: { fontSize: 17, fontWeight: '900', letterSpacing: -0.5, color: COLORS.primary, textTransform: 'uppercase' },
  aiStatus: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.primary, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 4 },
  statusText: { fontSize: 9, fontWeight: '700', letterSpacing: 2, color: COLORS.primary, textTransform: 'uppercase' },
  quizButton: { width: 44, height: 44, borderRadius: 12, backgroundColor: `${COLORS.primary}15`, justifyContent: 'center', alignItems: 'center' },
  messageList: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 12, gap: 16 },
  bubbleRow: { gap: 4 },
  bubbleRowUser: { alignItems: 'flex-end' },
  bubbleRowAI: { alignItems: 'flex-start' },
  bubble: { maxWidth: '88%', borderRadius: 20, padding: 16 },
  bubbleUser: { backgroundColor: COLORS.surfaceContainerHigh, borderTopRightRadius: 4, borderWidth: 1, borderColor: `${COLORS.outlineVariant}20` },
  bubbleAI: { backgroundColor: COLORS.surfaceContainerLow, borderTopLeftRadius: 4, borderWidth: 1, borderColor: `${COLORS.primary}20` },
  aiHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  aiHeaderText: { fontSize: 9, fontWeight: '700', letterSpacing: 2, color: COLORS.primary, textTransform: 'uppercase' },
  bubbleText: { fontSize: 14, color: COLORS.onSurface, lineHeight: 22 },
  timestamp: { fontSize: 9, color: COLORS.outline, textTransform: 'uppercase', letterSpacing: 0.5, marginHorizontal: 4 },
  typingBubble: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 14 },
  typingDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary },
  emptyChat: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, paddingHorizontal: 32, gap: 16 },
  emptyChatTitle: { fontSize: 20, fontWeight: '800', color: COLORS.onSurface, letterSpacing: -0.3 },
  emptyChatSub: { fontSize: 14, color: COLORS.onSurfaceVariant, textAlign: 'center', lineHeight: 22 },
  inputArea: { borderTopWidth: 1, borderTopColor: `${COLORS.outlineVariant}20`, backgroundColor: COLORS.background, paddingBottom: Platform.OS === 'ios' ? 28 : 16, paddingTop: 12 },
  chipsRow: { paddingHorizontal: 16, gap: 8, marginBottom: 10 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: `${COLORS.primary}08`,
    borderWidth: 1,
    borderColor: `${COLORS.primary}25`,
    minHeight: 36,
    justifyContent: 'center',
  },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.primary },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    backgroundColor: COLORS.surfaceContainerHigh,
    borderRadius: 16,
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: `${COLORS.outlineVariant}20`,
    minHeight: 52,
  },
  micButton: { width: 44, height: 52, justifyContent: 'center', alignItems: 'center' },
  textInput: { flex: 1, fontSize: 14, color: COLORS.onSurface, paddingVertical: 12, maxHeight: 96 },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 4,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
  sendButtonDisabled: { backgroundColor: COLORS.surfaceContainerHighest, shadowOpacity: 0 },
});
