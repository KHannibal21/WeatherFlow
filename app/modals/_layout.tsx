import { Stack } from 'expo-router';

export default function ModalLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        presentation: 'modal',
        headerStyle: {
          backgroundColor: '#007AFF',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen
        name="details"
        options={{
          title: 'Өлшеу Толығырақ',
        }}
      />
      <Stack.Screen
        name="settings"
        options={{
          title: 'Баптаулар',
        }}
      />
    </Stack>
  );
}