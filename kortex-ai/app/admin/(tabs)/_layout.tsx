import React from 'react';
import { Tabs, router } from 'expo-router';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS } from '@/constants/colors';
import { useAuthStore } from '@/store/authStore';
import { useEffect } from 'react';

const ADMIN_TABS = [
  { name: 'overview', label: 'Overview', icon: 'dashboard' as const },
  { name: 'uploads', label: 'Uploads', icon: 'cloud-upload' as const },
  { name: 'students', label: 'Students', icon: 'group' as const },
  { name: 'settings', label: 'Settings', icon: 'settings' as const },
];

function AdminTabBar({ state, navigation }: BottomTabBarProps) {
  return (
    <View style={styles.tabBar}>
      {state.routes.map((route, index) => {
        const tab = ADMIN_TABS.find((t) => t.name === route.name);
        if (!tab) return null;
        const isFocused = state.index === index;

        const onPress = () => {
          if (!isFocused) {
            if (Platform.OS === 'ios') Haptics.selectionAsync();
            navigation.navigate(route.name);
          }
        };

        return (
          <Pressable
            key={route.name}
            onPress={onPress}
            android_ripple={{ color: `${COLORS.primary}20`, borderless: true }}
            style={({ pressed }) => [
              styles.tabItem,
              isFocused && styles.tabItemActive,
              pressed && !isFocused && { opacity: 0.7 },
            ]}
            accessibilityLabel={tab.label}
            accessibilityRole="tab"
            accessibilityState={{ selected: isFocused }}
          >
            <MaterialIcons
              name={tab.icon as any}
              size={22}
              color={isFocused ? '#000000' : '#9ca3af'}
            />
            <Text style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>
              {tab.label.toUpperCase()}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function AdminLayout() {
  const { role } = useAuthStore();

  // Guard: redirect non-class_rep users
  useEffect(() => {
    if (role && role !== 'class_rep') {
      router.replace('/(tabs)/forge');
    }
  }, [role]);

  return (
    <Tabs
      tabBar={(props) => <AdminTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="overview" />
      <Tabs.Screen name="uploads" />
      <Tabs.Screen name="students" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.85)',
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
    paddingTop: 10,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: `${COLORS.outlineVariant}20`,
    gap: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 12,
    minHeight: 52,
    gap: 3,
  },
  tabItemActive: { backgroundColor: COLORS.primary, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.3, shadowRadius: 12 },
  tabLabel: { fontSize: 8, fontWeight: '700', letterSpacing: 1, color: '#9ca3af', textTransform: 'uppercase' },
  tabLabelActive: { color: '#000000' },
});
