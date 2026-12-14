// QR-пропуск. Нақты QR кодты кейін сервер береді (уақытша токенмен).
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { employee } from '@/data/mock';
import { useLanguage } from '@/i18n/LanguageContext';
import { Avatar } from '@/profile/Avatar';
import { colors, radius } from '@/theme/colors';

export default function QrScreen() {
  const { t, pick } = useLanguage();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title={t('qrTitle')} />
      <View style={styles.card}>
        <Avatar size={84} />
        <Text style={[styles.name, { marginTop: 12 }]}>{employee.fullName}</Text>
        <Text style={styles.meta}>
          {pick(employee.position)} · № {employee.employeeNo}
        </Text>
        <View style={styles.qrBox} accessibilityLabel={t('qrPlaceholder')}>
          <Ionicons name="qr-code" size={150} color={colors.navy} />
          <Text style={styles.placeholder}>{t('qrPlaceholder')}</Text>
        </View>
        <Text style={styles.hint}>{t('qrHint')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { margin: 16, padding: 20, borderRadius: radius.lg, backgroundColor: colors.card, alignItems: 'center' },
  name: { fontSize: 18, fontWeight: '700', color: colors.text, textAlign: 'center' },
  meta: { fontSize: 14, color: colors.muted, marginTop: 4, textAlign: 'center' },
  qrBox: {
    marginTop: 20,
    width: 240,
    height: 240,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: { fontSize: 12, color: colors.muted, marginTop: 4 },
  hint: { marginTop: 16, fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 20 },
});
