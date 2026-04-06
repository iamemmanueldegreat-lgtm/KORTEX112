import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/colors';
import { supabase } from '@/lib/supabase';
import { useAuthStore, type UserLevel } from '@/store/authStore';

interface UploadedMaterial {
  id: string;
  title: string;
  fileName: string;
  department?: string;
  level?: string;
  status: 'ready' | 'processing' | 'error';
  createdAt: string;
}

export default function UploadsScreen() {
  const { user, profile } = useAuthStore();
  const [courseTitle, setCourseTitle] = useState('');
  const [topicName, setTopicName] = useState('');
  const [selectedFile, setSelectedFile] = useState<{ name: string; uri: string; type: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [materials, setMaterials] = useState<UploadedMaterial[]>([]);

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('materials')
      .select('*')
      .eq('uploaded_by', user.id)
      .order('created_at', { ascending: false })
      .limit(10);

    if (data) {
      setMaterials(
        data.map((m: any) => ({
          id: m.id,
          title: m.title,
          fileName: m.file_url?.split('/').pop() ?? m.title,
          status: m.ai_status === 'ready' ? 'ready' : 'processing',
          createdAt: m.created_at,
        }))
      );
    }
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setSelectedFile({ name: asset.name, uri: asset.uri, type: asset.mimeType ?? 'application/pdf' });
      }
    } catch (e) {
      Alert.alert('Error', 'Could not open file picker.');
    }
  };

  const handleUpload = async () => {
    if (!courseTitle.trim()) {
      Alert.alert('Missing field', 'Please enter the course title.');
      return;
    }
    if (!selectedFile) {
      Alert.alert('No file selected', 'Please select a PDF, DOCX, or PPTX file to upload.');
      return;
    }
    if (!user) return;

    setUploading(true);
    try {
      // Read file as base64
      const base64 = await FileSystem.readAsStringAsync(selectedFile.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const fileName = `${user.id}/${Date.now()}_${selectedFile.name}`;
      const fileData = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));

      // Upload to Supabase Storage
      const { data: storageData, error: storageError } = await supabase.storage
        .from('materials')
        .upload(fileName, fileData, {
          contentType: selectedFile.type,
          upsert: false,
        });

      if (storageError) throw storageError;

      const { data: urlData } = supabase.storage.from('materials').getPublicUrl(fileName);

      // Save material record
      const { error: dbError } = await supabase.from('materials').insert({
        uploaded_by: user.id,
        title: `${courseTitle.trim()} — ${topicName.trim() || 'Untitled'}`,
        file_url: urlData.publicUrl,
        file_type: selectedFile.type,
        ai_status: 'processing',
        department: profile?.department ?? '',
        level: profile?.level ?? '',
        school: profile?.school ?? '',
      });

      if (dbError) throw dbError;

      Alert.alert('Uploaded!', 'Your material has been uploaded and is being processed.');
      setCourseTitle('');
      setTopicName('');
      setSelectedFile(null);
      
      // Simulate AI processing completion for demo
      setTimeout(() => {
        fetchMaterials();
      }, 3000);
    } catch (e: any) {
      Alert.alert('Upload Failed', e.message ?? 'Something went wrong. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const renderMaterial = ({ item }: { item: UploadedMaterial }) => (
    <View style={styles.materialItem}>
      <View style={styles.materialIcon}>
        <MaterialIcons
          name={item.status === 'ready' ? 'article' : 'sync'}
          size={22}
          color={item.status === 'ready' ? COLORS.secondary : COLORS.onSurfaceVariant}
        />
      </View>
      <View style={styles.materialInfo}>
        <Text style={styles.materialName} numberOfLines={1}>{item.fileName}</Text>
        {item.status === 'ready' ? (
          <Text style={styles.materialStatusReady}>AI READY</Text>
        ) : (
          <View style={styles.processingRow}>
            <Text style={styles.materialStatusProcessing}>INGESTING</Text>
            <View style={styles.processingBar}>
              <View style={styles.processingFill} />
            </View>
          </View>
        )}
      </View>
      {item.status === 'ready' && (
        <MaterialIcons name="check-circle" size={22} color={COLORS.primary} />
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <MaterialIcons name="bolt" size={24} color={COLORS.primary} />
        <Text style={styles.brandText}>KORTEX</Text>
        <View style={{ flex: 1 }} />
        <Pressable style={styles.notifBtn} hitSlop={8} accessibilityLabel="Notifications">
          <MaterialIcons name="notifications" size={22} color={COLORS.primary} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Page title */}
        <View style={styles.titleSection}>
          <Text style={styles.subtitle}>CONTRIBUTION PORTAL</Text>
          <Text style={styles.pageTitle}>Upload{'\n'}Materials</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Course title */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>COURSE TITLE</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., MTH 101"
              placeholderTextColor="#4b5563"
              value={courseTitle}
              onChangeText={setCourseTitle}
              accessibilityLabel="Course title"
            />
          </View>

          {/* Topic name */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>TOPIC / LECTURE NAME</Text>
            <TextInput
              style={styles.input}
              placeholder="Introduction to Calculus"
              placeholderTextColor="#4b5563"
              value={topicName}
              onChangeText={setTopicName}
              accessibilityLabel="Topic or lecture name"
            />
          </View>

          {/* Drop zone */}
          <Pressable
            onPress={pickDocument}
            style={({ pressed }) => [styles.dropZone, pressed && { borderColor: `${COLORS.primary}60` }, selectedFile && styles.dropZoneSelected]}
            accessibilityLabel="Upload file"
            accessibilityRole="button"
          >
            <View style={styles.dropZoneIcon}>
              <MaterialIcons
                name={selectedFile ? 'check-circle' : 'description'}
                size={36}
                color={selectedFile ? COLORS.primary : COLORS.onSurfaceVariant}
              />
            </View>
            {selectedFile ? (
              <>
                <Text style={styles.selectedFileName} numberOfLines={1}>{selectedFile.name}</Text>
                <Text style={styles.dropZoneHint}>Tap to change file</Text>
              </>
            ) : (
              <>
                <Text style={styles.dropZoneTitle}>
                  Drop files here or{' '}
                  <Text style={styles.dropZoneLink}>Click to upload</Text>
                </Text>
                <Text style={styles.dropZoneHint}>SUPPORT: PDF, DOCX, PPTX (MAX 25MB)</Text>
              </>
            )}
          </Pressable>
        </View>

        {/* Recent Activity */}
        {materials.length > 0 && (
          <View style={styles.recentSection}>
            <View style={styles.recentHeader}>
              <MaterialIcons name="trending-up" size={16} color={COLORS.primary} />
              <Text style={styles.recentTitle}>RECENT ACTIVITY</Text>
            </View>
            <FlatList
              data={materials}
              renderItem={renderMaterial}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
            />
          </View>
        )}

        {/* Impact */}
        <Text style={styles.impactText}>
          Impact: <Text style={styles.impactAccent}>120 students</Text> powered up by your data.
        </Text>

        {/* Upload button */}
        <Pressable
          onPress={handleUpload}
          disabled={uploading}
          style={({ pressed }) => [
            styles.uploadButton,
            pressed && { opacity: 0.88, transform: [{ scale: 0.97 }] },
            uploading && { opacity: 0.7 },
          ]}
          accessibilityLabel="Upload material"
          accessibilityRole="button"
        >
          {uploading ? (
            <ActivityIndicator color="#000000" />
          ) : (
             <Text style={styles.uploadButtonText}>UPLOAD MATERIAL</Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    height: 60,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(99,102,241,0.1)',
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  brandText: { fontSize: 22, fontWeight: '900', letterSpacing: -1, color: COLORS.primary, textTransform: 'uppercase' },
  notifBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingHorizontal: 24, paddingTop: 28, paddingBottom: 40, gap: 28 },
  titleSection: { gap: 6 },
  subtitle: { fontSize: 10, fontWeight: '700', letterSpacing: 2, color: COLORS.secondary, textTransform: 'uppercase' },
  pageTitle: { fontSize: 40, fontWeight: '900', letterSpacing: -1.5, color: COLORS.onSurface, textTransform: 'uppercase', lineHeight: 44 },
  form: { gap: 18 },
  field: { gap: 8 },
  fieldLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 2, color: '#6b7280', textTransform: 'uppercase', marginLeft: 4 },
  input: {
    backgroundColor: COLORS.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: `${COLORS.secondary}20`,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 14,
    color: COLORS.onSurface,
    minHeight: 56,
  },
  dropZone: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: `${COLORS.secondary}35`,
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surfaceContainer,
    minHeight: 160,
    justifyContent: 'center',
  },
  dropZoneSelected: { borderColor: `${COLORS.primary}50`, backgroundColor: `${COLORS.primary}05` },
  dropZoneIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: `${COLORS.primary}12`,
    borderWidth: 1,
    borderColor: `${COLORS.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dropZoneTitle: { fontSize: 14, fontWeight: '700', color: COLORS.onSurface, textAlign: 'center' },
  dropZoneLink: { color: COLORS.primary, textDecorationLine: 'underline' },
  dropZoneHint: { fontSize: 11, color: '#6b7280', letterSpacing: 0.5, textTransform: 'uppercase', textAlign: 'center' },
  selectedFileName: { fontSize: 13, fontWeight: '700', color: COLORS.primary, maxWidth: '90%', textAlign: 'center' },
  recentSection: {
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: `${COLORS.secondary}15`,
    gap: 0,
  },
  recentHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: `${COLORS.outlineVariant}15` },
  recentTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 2, color: COLORS.onSurface, textTransform: 'uppercase' },
  materialItem: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 14 },
  materialIcon: { width: 40, height: 40, borderRadius: 10, backgroundColor: COLORS.surfaceContainerHighest, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: `${COLORS.outlineVariant}20` },
  materialInfo: { flex: 1, gap: 4 },
  materialName: { fontSize: 13, fontWeight: '700', color: COLORS.onSurface },
  materialStatusReady: { fontSize: 9, fontWeight: '900', letterSpacing: 1.5, color: COLORS.primary, textTransform: 'uppercase' },
  materialStatusProcessing: { fontSize: 9, fontWeight: '900', letterSpacing: 1.5, color: COLORS.secondary, textTransform: 'uppercase' },
  processingRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  processingBar: { flex: 1, height: 2, backgroundColor: COLORS.surfaceContainerHighest, borderRadius: 1, overflow: 'hidden', maxWidth: 80 },
  processingFill: { height: '100%', width: '66%', backgroundColor: COLORS.secondary },
  separator: { height: 1, backgroundColor: `${COLORS.outlineVariant}15`, marginHorizontal: 16 },
  impactText: { textAlign: 'center', fontSize: 10, fontWeight: '700', letterSpacing: 2, color: '#4b5563', textTransform: 'uppercase' },
  impactAccent: { color: COLORS.primary },
  uploadButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 60,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 10,
  },
  uploadButtonText: { fontSize: 16, fontWeight: '900', letterSpacing: 2, color: '#000000', textTransform: 'uppercase' },
});
