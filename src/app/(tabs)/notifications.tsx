import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useLanguage } from '@/i18n/LanguageContext';
import { useNotifications, type FeedItem } from '@/notifications/NotificationsContext';
import { colors, radius } from '@/theme/colors';

export default function NotificationsScreen() {
  const { t, lang } = useLanguage();
  const { feed, unread, markRead, markAllRead, markAllSeen } = useNotifications();
  const L = (kk: string, ru: string, en: string) => (lang === 'ru' ? ru : lang === 'en' ? en : kk);

  // Бетті ашқанда белгіше (қызыл сан) нөлденеді. Көк нүктелер басқанға дейін қалады.
  useFocusEffect(
    useCallback(() => {
      markAllSeen();
    }, [markAllSeen]),
  );

  const open = (n: FeedItem) => {
    markRead(n.id);
    router.push(n.href as never);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader
        title={t('notifications')}
        subtitle={unread > 0 ? `${L('Оқылмаған', 'Непрочитанных', 'Unread')}: ${unread}` : L('Барлығы оқылды', 'Всё прочитано', 'All read')}
        right={
          unread > 0 ? (
            <Pressable onPress={markAllRead} accessibilityRole="button" hitSlop={8} style={styles.readAll}>
              <Ionicons name="checkmark-done" size={18} color={colors.blue} />
              <Text style={styles.readAllText}>{L('Барлығын оқу', 'Прочитать все', 'Mark all read')}</Text>
            </Pressable>
          ) : null
        }
      />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
        {feed.map((n) => (
          <Row key={n.id} n={n} onPress={() => open(n)} />
        ))}
      </ScrollView>
    </View>
  );
}

function Row({ n, onPress }: { n: FeedItem; onPress: () => void }) {
  const { pick } = useLanguage();
  const urgent = n.urgent && !n.read;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={[styles.row, urgent && styles.urgent, n.read && !n.urgent && styles.readRow]}
    >
      <View style={[styles.icon, urgent && { backgroundColor: colors.warn }]}>
        <Ionicons name={n.icon} size={22} color={urgent ? colors.white : colors.blue} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, n.read && { fontWeight: '500' }]}>{pick(n.title)}</Text>
        <Text style={styles.time}>{typeof n.sub === 'string' ? n.sub : pick(n.sub)}</Text>
      </View>
      {!n.read ? <View style={[styles.unread, urgent && { backgroundColor: colors.warn }]} accessibilityLabel="unread" /> : null}
      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radius.md, backgroundColor: colors.card },
  readRow: { opacity: 0.75 },
  icon: { width: 42, height: 42, borderRadius: 12, backgroundColor: colors.blueSoft, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 15, fontWeight: '700', color: colors.text },
  time: { fontSize: 12, color: colors.muted, marginTop: 2 },
  urgent: { borderWidth: 1.5, borderColor: colors.warn, backgroundColor: colors.warnSoft },
  unread: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.blue },
  readAll: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 },
  readAllText: { fontSize: 13, fontWeight: '600', color: colors.blue },
});
