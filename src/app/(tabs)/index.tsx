// Басты бет — A нұсқасы
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LangSwitch } from '@/components/LangSwitch';
import { attention, employee, fieldWeather, nextShift, notificationsList, quickActions } from '@/data/mock';
import { useLanguage } from '@/i18n/LanguageContext';
import { colors, radius } from '@/theme/colors';

function greetingKey() {
  const h = new Date().getHours();
  if (h < 12) return 'greetMorning' as const;
  if (h < 18) return 'greetDay' as const;
  return 'greetEvening' as const;
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { t, pick, lang } = useLanguage();
  const unread = notificationsList.filter((n) => n.unread).length;
  const openService = (id: string) => router.push(`/service/${id}`);
  const rotation = lang === 'en' ? `${nextShift.rotationDays}${t('rotationDays')}` : `${nextShift.rotationDays} ${t('rotationDays')}`;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: 24 }}>
      {/* Көк тақырып */}
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <View style={styles.headerRow}>
          <View style={styles.brand}>
            <View style={styles.logo}>
              <Ionicons name="water" size={18} color={colors.navy} />
            </View>
            <Text style={styles.brandText}>KBM Live</Text>
          </View>
          <View style={styles.headerRight}>
            <LangSwitch dark />
            <Pressable
              onPress={() => router.navigate('/notifications')}
              accessibilityRole="button"
              accessibilityLabel={t('notifications')}
              style={styles.bell}
            >
              <Ionicons name="notifications-outline" size={22} color={colors.white} />
              {unread > 0 && (
                <View style={styles.bellBadge}>
                  <Text style={styles.bellBadgeText}>{unread}</Text>
                </View>
              )}
            </Pressable>
          </View>
        </View>

        <Text style={styles.greet} accessibilityRole="header">
          {t(greetingKey())}, {employee.firstName}
        </Text>
        <Text style={styles.role}>
          {pick(employee.position)} · № {employee.employeeNo}
        </Text>
        <View style={styles.weather}>
          <Ionicons name="partly-sunny-outline" size={16} color={colors.white} />
          <Text style={styles.weatherText}>
            {pick(fieldWeather.place)} · {fieldWeather.tempC > 0 ? '+' : fieldWeather.tempC < 0 ? '−' : ''}
            {Math.abs(fieldWeather.tempC)}° · {t('weatherWind')} {fieldWeather.windMs} {t('windUnit')}
          </Text>
        </View>
      </View>

      {/* Келесі ауысым + автобус */}
      <View style={styles.shiftCard}>
        <Text style={styles.overline}>{t('nextShift')}</Text>
        <View style={styles.shiftRow}>
          <Text style={styles.shiftTime}>
            {t('tomorrow')} · {nextShift.start}–{nextShift.end}
          </Text>
          <Text style={styles.rotation}>{rotation}</Text>
        </View>
        <Text style={styles.muted}>{pick(nextShift.place)}</Text>
        <View style={styles.divider} />
        <View style={styles.busRow}>
          <View style={styles.iconBox}>
            <Ionicons name="bus-outline" size={22} color={colors.blue} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.busTitle}>
              {t('shiftBus')} · {nextShift.busTime}
            </Text>
            <Text style={styles.mutedSmall}>
              №{nextShift.busRoute} {t('route')} · {t('pickupPoint')}
            </Text>
          </View>
          <Pressable onPress={() => openService('bus')} accessibilityRole="button" style={styles.mapBtn}>
            <Text style={styles.mapBtnText}>{t('onMap')}</Text>
          </Pressable>
        </View>
      </View>

      {/* Жылдам әрекеттер */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle} accessibilityRole="header">
          {t('quickActions')}
        </Text>
        <View style={styles.grid}>
          {quickActions.map((q) => (
            <Pressable key={q.id} onPress={() => openService(q.id)} accessibilityRole="button" style={styles.tile}>
              <View style={styles.iconBox}>
                <Ionicons name={q.icon} size={22} color={colors.blue} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.tileTitle} numberOfLines={2}>
                  {pick(q.title)}
                </Text>
                <Text style={styles.mutedSmall} numberOfLines={2}>
                  {pick(q.sub)}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Назар аударыңыз */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle} accessibilityRole="header">
          {t('attention')}
        </Text>
        <View style={styles.listCard}>
          {attention.map((a, i) => (
            <Pressable
              key={a.id}
              onPress={() => openService(a.serviceId)}
              accessibilityRole="button"
              style={[styles.listRow, i < attention.length - 1 && styles.listRowBorder]}
            >
              <View style={[styles.dot, { backgroundColor: a.tone === 'warn' ? colors.warn : colors.blue }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.listTitle}>{pick(a.title)}</Text>
                <Text style={[styles.listSub, a.tone === 'warn' && { color: colors.warn, fontWeight: '500' }]}>{pick(a.sub)}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.navy,
    paddingHorizontal: 20,
    paddingBottom: 60,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logo: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  brandText: { color: colors.white, fontSize: 17, fontWeight: '800' },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bell: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  bellBadge: {
    position: 'absolute', top: 6, right: 6, minWidth: 16, height: 16, borderRadius: 8, paddingHorizontal: 3,
    backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center',
  },
  bellBadgeText: { color: colors.white, fontSize: 10, fontWeight: '700' },
  greet: { marginTop: 18, color: colors.white, fontSize: 23, fontWeight: '700' },
  role: { marginTop: 4, color: 'rgba(255,255,255,0.82)', fontSize: 14 },
  weather: {
    marginTop: 12, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingVertical: 7, paddingHorizontal: 12, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.12)',
  },
  weatherText: { color: colors.white, fontSize: 13 },

  shiftCard: {
    marginTop: -42, marginHorizontal: 16, backgroundColor: colors.card, borderRadius: radius.lg, padding: 16,
    shadowColor: colors.navy, shadowOpacity: 0.12, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 4,
  },
  overline: { fontSize: 12, fontWeight: '600', color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.6 },
  shiftRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, marginTop: 4 },
  shiftTime: { fontSize: 18, fontWeight: '700', color: colors.text, flexShrink: 1 },
  rotation: { fontSize: 13, fontWeight: '600', color: colors.blue },
  muted: { fontSize: 14, color: colors.muted, marginTop: 2 },
  mutedSmall: { fontSize: 12, color: colors.muted, marginTop: 2 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 12 },
  busRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  busTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  iconBox: { width: 42, height: 42, borderRadius: 12, backgroundColor: colors.blueSoft, alignItems: 'center', justifyContent: 'center' },
  mapBtn: { minHeight: 40, paddingHorizontal: 12, borderRadius: 10, backgroundColor: colors.blueSoft, justifyContent: 'center' },
  mapBtnText: { color: colors.navy, fontSize: 13, fontWeight: '600' },

  section: { paddingHorizontal: 16, paddingTop: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    width: '48.5%', flexGrow: 1, flexBasis: '45%', backgroundColor: colors.card, borderRadius: radius.md, padding: 14,
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72,
  },
  tileTitle: { fontSize: 15, fontWeight: '600', color: colors.text },

  listCard: { backgroundColor: colors.card, borderRadius: radius.md, overflow: 'hidden' },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16 },
  listRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  dot: { width: 10, height: 10, borderRadius: 5 },
  listTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  listSub: { fontSize: 13, color: colors.muted, marginTop: 2 },
});
