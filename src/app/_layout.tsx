import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/auth/AuthContext';
import { LockScreen } from '@/auth/LockScreen';
import { LanguageProvider } from '@/i18n/LanguageContext';
import { NotificationsProvider } from '@/notifications/NotificationsContext';
import { PermitsProvider } from '@/permits/PermitsContext';
import { ProfileProvider } from '@/profile/ProfileContext';
import { colors } from '@/theme/colors';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <AuthProvider>
          <ProfileProvider>
            <PermitsProvider>
              <NotificationsProvider>
                <StatusBar style="auto" />
                <View style={{ flex: 1 }}>
                  <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
                    <Stack.Screen name="(tabs)" />
                    <Stack.Screen name="service/[id]" />
                  </Stack>
                  {/* Код енгізілмейінше қосымша жабық */}
                  <LockScreen />
                </View>
              </NotificationsProvider>
            </PermitsProvider>
          </ProfileProvider>
        </AuthProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}
