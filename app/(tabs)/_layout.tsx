
import React from 'react';
import { Stack } from 'expo-router';
import FloatingTabBar, { TabBarItem } from '@/components/FloatingTabBar';

export default function TabLayout() {
  const tabs: TabBarItem[] = [
    {
      name: '(home)',
      route: '/(tabs)/(home)/',
      icon: 'self-improvement',
      label: 'Timer',
    },
    {
      name: 'about',
      route: '/(tabs)/about',
      icon: 'info',
      label: 'About',
    },
  ];

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'none',
        }}
      >
        <Stack.Screen key="home" name="(home)" />
        <Stack.Screen key="about" name="about" />
      </Stack>
      <FloatingTabBar tabs={tabs} />
    </>
  );
}
