import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LanguageProvider } from '@/i18n/LanguageContext';
import { NotificationsProvider } from '@/notifications/NotificationsContext';
import { PermitsProvider } from '@/permits/PermitsContext';
import { ProfileProvider } from '@/profile/ProfileContext';
import { colors } from '@/theme/colors';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <ProfileProvider>
          <PermitsProvider>
            <NotificationsProvider>
              <StatusBar style="auto" />
              <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="service/[id]" />
              </Stack>
            </NotificationsProvider>
          </PermitsProvider>
        </ProfileProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}
