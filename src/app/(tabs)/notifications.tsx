import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { workTypeById } from '@/data/permits';
import { usePermits } from '@/permits/PermitsContext';
import { ScreenHeader } from '@/components/ScreenHeader';
import { notificationsList } from '@/data/mock';
import { useLanguage } from '@/i18n/LanguageContext';
import { colors, radius } from '@/theme/colors';

export default function NotificationsScreen() {
  const { t, pick, lang } = useLanguage();
  const { mine } = usePermits();
  const L = (kk: string, ru: string, en: string) => (lang === 'ru' ? ru : lang === 'en' ? en : kk);
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title={t('notifications')} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
        {mine.map((p) => (
          <Pressable
            key={p.id}
            onPress={() => router.push(`/permits/${p.id}`)}
            accessibilityRole="button"
            style={[styles.row, styles.urgent]}
          >
            <View style={[styles.icon, { backgroundColor: colors.warn }]}>
              <Ionicons name="create-outline" size={22} color={colors.white} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{L('Нарядқа қолыңыз керек', 'Нужна подпись на наряде', 'Permit needs your signature')}</Text>
              <Text style={styles.time}>
                {p.id} · {pick(workTypeById(p.workType).name)}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.warn} />
          </Pressable>
        ))}
        {notificationsList.map((n) => (
          <View key={n.id} style={styles.row}>
            <View style={styles.icon}>
              <Ionicons name={n.icon} size={22} color={colors.blue} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{pick(n.title)}</Text>
              <Text style={styles.time}>{pick(n.time)}</Text>
            </View>
            {n.unread && <View style={styles.unread} accessibilityLabel="unread" />}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radius.md, backgroundColor: colors.card },
  icon: { width: 42, height: 42, borderRadius: 12, backgroundColor: colors.blueSoft, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 15, fontWeight: '600', color: colors.text },
  time: { fontSize: 12, color: colors.muted, marginTop: 2 },
  urgent: { borderWidth: 1.5, borderColor: colors.warn, backgroundColor: colors.warnSoft },
  unread: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.blue },
});
