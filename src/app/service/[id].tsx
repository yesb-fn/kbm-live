// Әр қызметтің ішкі беті. Әзірге барлығына ортақ «әзірленуде» беті.
// Нақты экран дайын болғанда: src/app/service/payslip.tsx сияқты жеке файл жасаңыз.
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { findService } from '@/data/services';
import { useLanguage } from '@/i18n/LanguageContext';
import { colors, radius } from '@/theme/colors';

export default function ServiceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { t, pick } = useLanguage();
  const found = id ? findService(id) : undefined;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + 8 }}>
      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        accessibilityRole="button"
        style={styles.back}
      >
        <Ionicons name="chevron-back" size={22} color={colors.navy} />
        <Text style={styles.backText}>{t('back')}</Text>
      </Pressable>

      <View style={styles.body}>
        {found && (
          <View style={[styles.icon, { backgroundColor: found.group.soft }]}>
            <Ionicons name={found.service.icon} size={40} color={found.group.color} />
          </View>
        )}
        <Text style={styles.title} accessibilityRole="header">
          {found ? pick(found.service.name) : id}
        </Text>
        <Text style={styles.sub}>{t('inDevelopment')}</Text>
        <Text style={styles.hint}>{t('inDevelopmentSub')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 12, minHeight: 44, alignSelf: 'flex-start' },
  backText: { color: colors.navy, fontSize: 16, fontWeight: '600' },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, marginBottom: 80 },
  icon: { width: 88, height: 88, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  title: { marginTop: 18, fontSize: 22, fontWeight: '800', color: colors.text, textAlign: 'center' },
  sub: { marginTop: 8, fontSize: 16, fontWeight: '600', color: colors.muted, textAlign: 'center' },
  hint: { marginTop: 6, fontSize: 14, color: colors.muted, textAlign: 'center' },
});
