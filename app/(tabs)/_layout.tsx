import { Tabs } from 'expo-router';
import { Text, View } from 'react-native';
import Colors from '../../constants/Colors';

/**
 * Tab Icon Component
 * A simple text-based icon for each tab
 */
function TabIcon({ icon, focused }: { icon: string; focused: boolean }) {
  return (
    <Text style={{ fontSize: 24, opacity: focused ? 1 : 0.5 }}>
      {icon}
    </Text>
  );
}

/**
 * Tab Layout
 * Configures the bottom tab navigation with 3 tabs:
 * - Home (Pet)
 * - Tasks (List)
 * - Us (Partners)
 */
export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        // Tab bar styling
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.text,
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopColor: Colors.lightGray,
          paddingTop: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
          marginBottom: 5,
        },
        // Header styling
        headerStyle: {
          backgroundColor: Colors.background,
        },
        headerTintColor: Colors.text,
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      {/* Home Tab - Virtual Pet */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerTitle: 'CozyPet',
          tabBarIcon: ({ focused }) => <TabIcon icon="🐾" focused={focused} />,
        }}
      />

      {/* Tasks Tab - Shared Task List */}
      <Tabs.Screen
        name="tasks"
        options={{
          title: 'Tasks',
          headerTitle: 'Our Tasks',
          tabBarIcon: ({ focused }) => <TabIcon icon="📋" focused={focused} />,
        }}
      />

      {/* Us Tab - Partner Moods */}
      <Tabs.Screen
        name="us"
        options={{
          title: 'Us',
          headerTitle: 'Us',
          tabBarIcon: ({ focused }) => <TabIcon icon="💕" focused={focused} />,
        }}
      />
    </Tabs>
  );
}
