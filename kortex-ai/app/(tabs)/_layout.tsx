import React from 'react';
import { Tabs } from 'expo-router';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS } from '@/constants/colors';

const TABS = [
  { name: 'forge', label: 'Home', icon: 'home' as const },
  { name: 'pulse', label: 'Library', icon: 'menu-book' as const },
  { name: 'notes', label: 'Notes', icon: 'edit-note' as const },
  { name: 'community', label: 'Community', icon: 'groups' as const },
];

function KortexTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  return (
    <View style={styles.tabBar}>
      {state.routes.map((route, index) => {
        const tab = TABS.find((t) => t.name === route.name);
        if (!tab) return null;
        const isFocused = state.index === index;

        const onPress = () => {
          if (!isFocused) {
            if (Platform.OS === 'ios') {
              Haptics.selectionAsync();
            }
            navigation.navigate(route.name);
          }
        };

        return (
          <Pressable
            key={route.name}
            onPress={onPress}
            android_ripple={{ color: `${COLORS.primary}20`, borderless: true, radius: 36 }}
            style={({ pressed }) => [
              styles.tabItem,
              isFocused && styles.tabItemActive,
              pressed && !isFocused && styles.tabItemPressed,
            ]}
            accessibilityLabel={tab.label}
            accessibilityRole="tab"
            accessibilityState={{ selected: isFocused }}
          >
            <MaterialIcons
              name={tab.icon as any}
              size={22}
              color={isFocused ? '#000000' : COLORS.onSurfaceVariant}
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

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <KortexTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="forge" />
      <Tabs.Screen name="pulse" />
      <Tabs.Screen name="notes" />
      <Tabs.Screen name="community" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(14,14,14,0.95)',
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
    paddingTop: 10,
    paddingHorizontal: 8,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.5,
    shadowRadius: 30,
    elevation: 20,
    gap: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 14,
    minHeight: 52,
    gap: 3,
    opacity: 0.55,
  },
  tabItemActive: {
    backgroundColor: COLORS.primary,
    opacity: 1,
  },
  tabItemPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.92 }],
  },
  tabLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: COLORS.onSurfaceVariant,
    textTransform: 'uppercase',
  },
  tabLabelActive: {
    color: '#000000',
  },
});
