import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/colors';

export default function StudentsScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.content}>
        <View style={styles.iconBox}>
          <MaterialIcons name="group" size={48} color={COLORS.secondary} />
        </View>
        <Text style={styles.title}>STUDENTS</Text>
        <Text style={styles.subtitle}>Class roster and engagement analytics coming in v2.</Text>
        <View style={styles.badge}><Text style={styles.badgeText}>COMING SOON — V2</Text></View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40, gap: 16 },
  iconBox: { width: 96, height: 96, borderRadius: 28, backgroundColor: `${COLORS.secondary}10`, borderWidth: 1, borderColor: `${COLORS.secondary}20`, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  title: { fontSize: 32, fontWeight: '900', letterSpacing: -1, color: COLORS.onSurface, textTransform: 'uppercase' },
  subtitle: { fontSize: 14, color: COLORS.onSurfaceVariant, textAlign: 'center', lineHeight: 22 },
  badge: { marginTop: 8, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: `${COLORS.outlineVariant}40`, backgroundColor: COLORS.surfaceContainerHigh },
  badgeText: { fontSize: 10, fontWeight: '700', letterSpacing: 2, color: COLORS.onSurfaceVariant, textTransform: 'uppercase' },
});
