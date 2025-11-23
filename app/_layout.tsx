import { Stack } from 'expo-router';
import { TemperatureProvider } from '@/contexts/TemperatureContext';

export default function RootLayout() {
  return (
    <TemperatureProvider>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(modals)" options={{
          headerShown: false,
          presentation: 'modal'
        }} />
      </Stack>
    </TemperatureProvider>
  );
}