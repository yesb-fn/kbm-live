import Constants from 'expo-constants';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LangSwitch } from '@/components/LangSwitch';
import { ScreenHeader } from '@/components/ScreenHeader';
import { employee } from '@/data/mock';
import { useLanguage } from '@/i18n/LanguageContext';
import { colors, radius } from '@/theme/colors';

export default function ProfileScreen() {
  const { t, pick } = useLanguage();
  const rows: [string, string][] = [
    [t('employeeNo'), employee.employeeNo],
    [t('position'), pick(employee.position)],
    [t('workplace'), pick(employee.workplace)],
  ];
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title={t('profileTitle')} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14 }}>
        <View style={[styles.card, { alignItems: 'center' }]}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{employee.initials}</Text>
          </View>
          <Text style={styles.name}>{employee.fullName}</Text>
        </View>

        <View style={styles.card}>
          {rows.map(([label, value], i) => (
            <View key={label} style={[styles.row, i < rows.length - 1 && styles.border]}>
              <Text style={styles.label}>{label}</Text>
              <Text style={styles.value}>{value}</Text>
            </View>
          ))}
        </View>

        <View style={[styles.card, styles.row]}>
          <Text style={styles.value}>{t('language')}</Text>
          <LangSwitch />
        </View>

        <Pressable accessibilityRole="button" style={[styles.card, styles.logout]}>
          <Text style={styles.logoutText}>{t('logout')}</Text>
        </Pressable>

        <Text style={styles.version}>
          {t('version')} {Constants.expoConfig?.version ?? '1.0.0'}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 16 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.white, fontSize: 24, fontWeight: '700' },
  name: { marginTop: 12, fontSize: 17, fontWeight: '700', color: colors.text, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 10 },
  border: { borderBottomWidth: 1, borderBottomColor: colors.border },
  label: { fontSize: 14, color: colors.muted },
  value: { fontSize: 15, fontWeight: '600', color: colors.text, flexShrink: 1, textAlign: 'right' },
  logout: { alignItems: 'center', minHeight: 48, justifyContent: 'center' },
  logoutText: { color: colors.warn, fontSize: 15, fontWeight: '600' },
  version: { textAlign: 'center', color: colors.muted, fontSize: 12 },
});
