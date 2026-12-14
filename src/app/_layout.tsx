import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LanguageProvider } from '@/i18n/LanguageContext';
import { PermitsProvider } from '@/permits/PermitsContext';
import { colors } from '@/theme/colors';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <PermitsProvider>
          <StatusBar style="auto" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="service/[id]" />
          </Stack>
        </PermitsProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}
