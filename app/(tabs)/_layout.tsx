import { Tabs } from 'expo-router';
import { House, ChartLine, Clock, MagicWand } from 'phosphor-react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
        headerShown: true,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
        },
      }}>

      <Tabs.Screen
        name="index"
        options={{
          title: 'Басты бет',
          tabBarIcon: ({ color, size }) => <House size={size} color={color} />,
          headerTitle: 'Температура Күнделігі',
        }}
      />

      <Tabs.Screen
        name="graphs"
        options={{
          title: 'Графиктер',
          tabBarIcon: ({ color, size }) => <ChartLine size={size} color={color} />,
          headerTitle: 'Температура Графиктері',
        }}
      />

      <Tabs.Screen
        name="history"
        options={{
          title: 'Тарих',
          tabBarIcon: ({ color, size }) => <Clock size={size} color={color} />,
          headerTitle: 'Өлшеулер Тарихы',
        }}
      />

      <Tabs.Screen
        name="forecast"
        options={{
          title: 'Болжам',
          tabBarIcon: ({ color, size }) => <MagicWand size={size} color={color} />,
          headerTitle: 'Температура Болжамы',
        }}
      />
    </Tabs>
  );
}