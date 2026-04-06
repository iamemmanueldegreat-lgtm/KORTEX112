import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  Modal,
  Alert,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, RADIUS } from '@/constants/colors';

interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

const INITIAL_NOTES: Note[] = [
  {
    id: '1',
    title: 'Data Structures Key Points',
    content: '• Arrays: O(1) access, O(n) insert/delete\n• Linked Lists: O(n) access, O(1) insert/delete\n• Stacks: LIFO, push/pop operations\n• Queues: FIFO, enqueue/dequeue\n• Trees: hierarchical structure, BST property',
    createdAt: new Date(Date.now() - 86400000 * 2),
    updatedAt: new Date(Date.now() - 86400000),
  },
  {
    id: '2',
    title: 'Exam Reminders',
    content: 'MTH 101 - Next Friday\nCSC 201 - Two weeks from now\n\nRemember to review:\n- Fourier Transform\n- Big O Notation\n- Recursion patterns',
    createdAt: new Date(Date.now() - 86400000 * 5),
    updatedAt: new Date(Date.now() - 86400000 * 3),
  },
];

function formatDate(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString();
}

export default function NotesScreen() {
  const [notes, setNotes] = useState<Note[]>(INITIAL_NOTES);
  const [searchQuery, setSearchQuery] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [quickNote, setQuickNote] = useState('');

  const filteredNotes = useMemo(() => {
    if (searchQuery.trim() === '') return notes;
    const q = searchQuery.toLowerCase();
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q)
    );
  }, [notes, searchQuery]);

  const openNewNote = () => {
    setEditingNote(null);
    setNoteTitle('');
    setNoteContent('');
    setEditorOpen(true);
  };

  const openEditNote = (note: Note) => {
    setEditingNote(note);
    setNoteTitle(note.title);
    setNoteContent(note.content);
    setEditorOpen(true);
  };

  const saveNote = () => {
    if (!noteTitle.trim() && !noteContent.trim()) {
      setEditorOpen(false);
      return;
    }
    const now = new Date();
    if (editingNote) {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === editingNote.id
            ? { ...n, title: noteTitle.trim() || 'Untitled', content: noteContent, updatedAt: now }
            : n
        )
      );
    } else {
      const newNote: Note = {
        id: Date.now().toString(),
        title: noteTitle.trim() || 'Untitled',
        content: noteContent,
        createdAt: now,
        updatedAt: now,
      };
      setNotes((prev) => [newNote, ...prev]);
    }
    setEditorOpen(false);
  };

  const handleQuickNoteSend = () => {
    if (!quickNote.trim()) return;
    const now = new Date();
    const lines = quickNote.trim().split('\n');
    const title = lines[0].length > 40 ? lines[0].substring(0, 40) + '...' : lines[0];
    const newNote: Note = {
      id: Date.now().toString(),
      title: title || 'Quick Note',
      content: quickNote.trim(),
      createdAt: now,
      updatedAt: now,
    };
    setNotes((prev) => [newNote, ...prev]);
    setQuickNote('');
  };

  const deleteNote = (id: string) => {
    Alert.alert('Delete Note', 'Are you sure you want to delete this note?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => setNotes((prev) => prev.filter((n) => n.id !== id)),
      },
    ]);
  };

  const renderNote = useCallback(
    ({ item }: { item: Note }) => (
      <Pressable
        onPress={() => openEditNote(item)}
        style={({ pressed }) => [styles.noteCard, pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] }]}
        accessibilityLabel={`Note: ${item.title}`}
      >
        <View style={styles.noteHeader}>
          <Text style={styles.noteTitle} numberOfLines={1}>{item.title}</Text>
          <Pressable
            onPress={() => deleteNote(item.id)}
            style={styles.deleteButton}
            hitSlop={8}
            accessibilityLabel="Delete note"
          >
            <MaterialIcons name="delete-outline" size={20} color={COLORS.onSurfaceVariant} />
          </Pressable>
        </View>
        <Text style={styles.noteContent} numberOfLines={3}>{item.content}</Text>
        <Text style={styles.noteDate}>{formatDate(item.updatedAt)}</Text>
      </Pressable>
    ),
    []
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <MaterialIcons name="edit-note" size={24} color={COLORS.primary} />
          <Text style={styles.headerTitle}>My Notes</Text>
        </View>
        <Pressable
          onPress={openNewNote}
          style={styles.addButton}
          accessibilityLabel="Create new note"
        >
          <MaterialIcons name="add" size={24} color="#000000" />
        </Pressable>
      </View>

      {/* Search */}
      <View style={styles.searchBox}>
        <MaterialIcons name="search" size={20} color={COLORS.onSurfaceVariant} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search notes..."
          placeholderTextColor={`${COLORS.onSurfaceVariant}60`}
          value={searchQuery}
          onChangeText={setSearchQuery}
          accessibilityLabel="Search notes"
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
            <MaterialIcons name="close" size={20} color={COLORS.onSurfaceVariant} />
          </Pressable>
        )}
      </View>

      {/* Notes List */}
      {filteredNotes.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialIcons name="edit-note" size={64} color={`${COLORS.onSurfaceVariant}30`} />
          <Text style={styles.emptyTitle}>
            {searchQuery ? 'No notes found' : 'No notes yet'}
          </Text>
          <Text style={styles.emptySubtitle}>
            {searchQuery
              ? 'Try a different search term'
              : 'Type a quick note below to get started'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredNotes}
          renderItem={renderNote}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.notesList}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Quick Note Input Bar */}
      <View style={styles.inputArea}>
        <TextInput
          style={styles.quickNoteInput}
          placeholder="Type a quick note..."
          placeholderTextColor={`${COLORS.onSurfaceVariant}40`}
          value={quickNote}
          onChangeText={setQuickNote}
          multiline
          maxLength={500}
          onSubmitEditing={handleQuickNoteSend}
          returnKeyType="send"
          blurOnSubmit={false}
          accessibilityLabel="Quick note input"
        />
        <Pressable
          onPress={handleQuickNoteSend}
          disabled={!quickNote.trim()}
          style={({ pressed }) => [
            styles.sendButton,
            !quickNote.trim() && styles.sendButtonDisabled,
            pressed && { transform: [{ scale: 0.9 }] },
          ]}
          accessibilityLabel="Save note"
          accessibilityRole="button"
        >
          <MaterialIcons name="save" size={20} color="#000000" />
        </Pressable>
      </View>

      {/* Note Editor Modal */}
      <Modal visible={editorOpen} animationType="slide" onRequestClose={saveNote}>
        <KeyboardAvoidingView
          style={styles.editorSafeArea}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <SafeAreaView style={styles.editorSafeAreaInner} edges={['top']}>
            {/* Editor Header */}
            <View style={styles.editorHeader}>
              <Pressable
                onPress={saveNote}
                style={styles.editorBackButton}
                hitSlop={8}
                accessibilityLabel="Save and go back"
              >
                <MaterialIcons name="arrow-back" size={24} color={COLORS.primary} />
                <Text style={styles.editorBackText}>Back</Text>
              </Pressable>
              <Text style={styles.editorHeaderTitle}>
                {editingNote ? 'Edit Note' : 'New Note'}
              </Text>
              <Pressable
                onPress={() => {
                  if (editingNote) deleteNote(editingNote.id);
                  setEditorOpen(false);
                }}
                style={styles.editorDeleteButton}
                hitSlop={8}
                accessibilityLabel="Delete note"
              >
                <MaterialIcons name="delete-outline" size={22} color={COLORS.error} />
              </Pressable>
            </View>

            {/* Title Input */}
            <TextInput
              style={styles.titleInput}
              placeholder="Note title..."
              placeholderTextColor={`${COLORS.onSurfaceVariant}40`}
              value={noteTitle}
              onChangeText={setNoteTitle}
              autoFocus={!editingNote}
              accessibilityLabel="Note title"
            />

            {/* Content Input */}
            <TextInput
              style={styles.contentInput}
              placeholder="Start writing..."
              placeholderTextColor={`${COLORS.onSurfaceVariant}30`}
              value={noteContent}
              onChangeText={setNoteContent}
              multiline
              textAlignVertical="top"
              accessibilityLabel="Note content"
            />
          </SafeAreaView>
        </KeyboardAvoidingView>
      </Modal>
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
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Search
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerHighest,
    borderRadius: 14,
    paddingHorizontal: 16,
    minHeight: 48,
    marginHorizontal: 24,
    marginTop: 16,
    gap: 10,
  },
  searchIcon: { marginRight: 0 },
  searchInput: { flex: 1, fontSize: 14, color: '#ffffff', minHeight: 48 },

  // Notes List
  notesList: { padding: 24, gap: 12, paddingBottom: 100 },
  noteCard: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADIUS.md,
    padding: 16,
    borderWidth: 1,
    borderColor: `${COLORS.outlineVariant}15`,
    minHeight: 100,
    gap: 8,
  },
  noteHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  noteTitle: { fontSize: 16, fontWeight: '700', color: COLORS.onSurface, flex: 1 },
  deleteButton: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  noteContent: { fontSize: 13, color: COLORS.onSurfaceVariant, lineHeight: 20 },
  noteDate: { fontSize: 10, color: `${COLORS.onSurfaceVariant}60`, textTransform: 'uppercase', letterSpacing: 1 },

  // Empty State
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40, gap: 12 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: COLORS.onSurface },
  emptySubtitle: { fontSize: 14, color: COLORS.onSurfaceVariant, textAlign: 'center', lineHeight: 22 },

  // Quick Note Input
  inputArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: `${COLORS.outlineVariant}20`,
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
    paddingBottom: Platform.OS === 'ios' ? 28 : 16,
    paddingTop: 12,
    gap: 8,
  },
  quickNoteInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.onSurface,
    backgroundColor: COLORS.surfaceContainerHigh,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxHeight: 96,
    minHeight: 44,
    borderWidth: 1,
    borderColor: `${COLORS.outlineVariant}20`,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
  sendButtonDisabled: { backgroundColor: COLORS.surfaceContainerHighest, shadowOpacity: 0 },

  // Editor
  editorSafeArea: { flex: 1, backgroundColor: COLORS.background },
  editorSafeAreaInner: { flex: 1, backgroundColor: COLORS.background },
  editorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    height: 56,
    borderBottomWidth: 1,
    borderBottomColor: `${COLORS.outlineVariant}15`,
    gap: 12,
  },
  editorBackButton: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  editorBackText: { fontSize: 14, fontWeight: '600', color: COLORS.primary },
  editorHeaderTitle: { flex: 1, fontSize: 16, fontWeight: '700', color: COLORS.onSurface, textAlign: 'center' },
  editorDeleteButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  titleInput: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.onSurface,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 12,
  },
  contentInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.onSurface,
    paddingHorizontal: 24,
    paddingVertical: 16,
    lineHeight: 24,
  },
});
