// Профиль: фото, жеке карточка, AI-көмекші, бөлімдер және баптаулар
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LangSwitch } from '@/components/LangSwitch';
import { employee } from '@/data/mock';
import { useLanguage } from '@/i18n/LanguageContext';
import { useNotifications } from '@/notifications/NotificationsContext';
import { usePermits } from '@/permits/PermitsContext';
import { Avatar } from '@/profile/Avatar';
import { PhotoSheet } from '@/profile/PhotoSheet';
import { useProfile, type Settings } from '@/profile/ProfileContext';
import { useAuth } from '@/auth/AuthContext';
import { colors, radius } from '@/theme/colors';

type IconName = keyof typeof Ionicons.glyphMap;

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { lang, pick } = useLanguage();
  const { mine } = usePermits();
  const { badge } = useNotifications();
  const { settings, setSetting } = useProfile();
  const { autoLock, setAutoLock, lock } = useAuth();
  const [sheet, setSheet] = useState(false);
  const L = (kk: string, ru: string, en: string) => (lang === 'ru' ? ru : lang === 'en' ? en : kk);
  const go = (href: string) => router.push(href as never);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <LinearGradient
          colors={['#0A3A7E', '#1565D8', '#3B8CF0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[s.hero, { paddingTop: insets.top + 12 }]}
        >
          <View style={s.heroRow}>
            <View style={s.roleChip}>
              <View style={s.onDot} />
              <Text style={s.roleText}>{L('Ауысымда', 'На смене', 'On shift')}</Text>
            </View>
            <Pressable
              onPress={() => go('/notifications')}
              accessibilityRole="button"
              accessibilityLabel={L('Хабарламалар', 'Уведомления', 'Notifications')}
              style={s.bell}
            >
              <Ionicons name="notifications-outline" size={22} color={colors.white} />
              {badge > 0 ? (
                <View style={s.bellBadge}>
                  <Text style={s.bellBadgeText}>{badge}</Text>
                </View>
              ) : null}
            </Pressable>
          </View>
          <Text style={s.heroTitle} accessibilityRole="header">
            {L('Профиль', 'Профиль', 'Profile')}
          </Text>
        </LinearGradient>

        {/* Жеке карточка */}
        <View style={[s.card, s.me]}>
          <Pressable
            onPress={() => setSheet(true)}
            accessibilityRole="button"
            accessibilityLabel={L('Фотоны өзгерту', 'Изменить фото', 'Change photo')}
          >
            <Avatar size={72} />
            <View style={s.cam}>
              <Ionicons name="camera" size={14} color={colors.white} />
            </View>
          </Pressable>
          <Pressable onPress={() => go('/profile/details')} accessibilityRole="button" style={s.meText}>
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{employee.fullName.split(' ').slice(0, 2).reverse().join(' ')}</Text>
              <Text style={s.meSub} numberOfLines={1}>
                {pick(employee.position)}
              </Text>
              <Text style={s.meSub} numberOfLines={1}>
                № {employee.employeeNo} · {pick(employee.workplace)}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.muted} />
          </Pressable>
        </View>

        {/* AI-көмекші */}
        <Pressable onPress={() => go('/service/assistant')} accessibilityRole="button" style={[s.card, s.ai]}>
          <View style={[s.icon, { backgroundColor: colors.violetSoft, width: 52, height: 52 }]}>
            <Ionicons name="sparkles-outline" size={26} color={colors.violet} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.rowTitle}>KBM AI</Text>
            <Text style={s.rowSub}>
              {L('ТБ ережелері, наряд, кадр сұрақтары', 'Правила ТБ, наряды, вопросы по кадрам', 'Safety rules, permits, HR questions')}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.muted} />
        </Pressable>

        <Group title={L('Жұмыс', 'Работа', 'Work')}>
          <Row
            icon="document-lock-outline"
            title={L('Наряд-рұқсат', 'Наряд-допуск', 'Work permits')}
            badge={mine.length}
            onPress={() => go('/permits')}
          />
          <Row
            icon="document-text-outline"
            title={L('Есеп парағы', 'Расчётный листок', 'Payslip')}
            value={L('Қараша дайын', 'Ноябрь готов', 'Nov ready')}
            onPress={() => go('/service/payslip')}
          />
          <Row
            icon="calendar-outline"
            title={L('Еңбек демалысы', 'Отпуск', 'Leave')}
            value={L('18 күн', '18 дней', '18 days')}
            onPress={() => go('/service/leave')}
          />
          <Row
            icon="create-outline"
            title={L('Менің өтініштерім', 'Мои заявления', 'My requests')}
            value={L('2 қаралуда', '2 на рассмотрении', '2 in review')}
            onPress={() => go('/service/requests')}
            last
          />
        </Group>

        <Group title={L('Қауіпсіздік және денсаулық', 'Безопасность и здоровье', 'Safety & health')}>
          <Row
            icon="clipboard-outline"
            title={L('Жылдық ТБ тесті', 'Ежегодный тест ТБ', 'Annual safety test')}
            value={L('20.12 дейін', 'до 20.12', 'by 20 Dec')}
            warn
            onPress={() => go('/service/safety-test')}
          />
          <Row
            icon="medkit-outline"
            title={L('Медосмотр', 'Медосмотр', 'Medical check')}
            value={L('12 күн', '12 дней', '12 days')}
            onPress={() => go('/service/medical')}
          />
          <Row
            icon="ribbon-outline"
            title={L('Менің куәліктерім', 'Мои удостоверения', 'My certificates')}
            value={L('1 бітуде', '1 истекает', '1 expiring')}
            warn
            onPress={() => go('/service/certificates')}
            last
          />
        </Group>

        <Group title={L('Вахта', 'Вахта', 'Rotation')}>
          <Row
            icon="time-outline"
            title={L('Вахта кестесі', 'График вахты', 'Shift schedule')}
            value="14 / 14"
            onPress={() => go('/service/schedule')}
          />
          <Row icon="qr-code-outline" title={L('QR-пропуск', 'QR-пропуск', 'QR pass')} onPress={() => go('/qr')} last />
        </Group>

        <Group title={L('Баптаулар', 'Настройки', 'Settings')}>
          <View style={[s.row, s.divider]}>
            <View style={s.icon}>
              <Ionicons name="language-outline" size={22} color={colors.blue} />
            </View>
            <Text style={[s.rowTitle, { flex: 1 }]}>{L('Тіл', 'Язык', 'Language')}</Text>
            <LangSwitch />
          </View>
          <Row
            icon="keypad-outline"
            title={L('Кіру кодын өзгерту', 'Изменить код входа', 'Change sign-in code')}
            onPress={() => go('/profile/pin')}
          />
          <View style={[s.row, s.divider]}>
            <View style={s.icon}>
              <Ionicons name="lock-closed-outline" size={22} color={colors.blue} />
            </View>
            <Text style={[s.rowTitle, { flex: 1 }]}>
              {L('1 минуттан соң құлыптау', 'Блокировать через 1 минуту', 'Auto-lock after 1 min')}
            </Text>
            <Switch
              value={autoLock}
              onValueChange={setAutoLock}
              trackColor={{ true: colors.blue, false: colors.border }}
              thumbColor={colors.white}
              accessibilityLabel={L('Автоқұлып', 'Автоблокировка', 'Auto-lock')}
            />
          </View>
          <Toggle
            k="offline"
            icon="cloud-offline-outline"
            title={L('Офлайн режим (кен орнында)', 'Офлайн-режим (на месторождении)', 'Offline mode (in the field)')}
            settings={settings}
            onChange={setSetting}
          />
          <Row
            icon="chatbubbles-outline"
            title={L('Көмек және қолдау', 'Помощь и поддержка', 'Help & support')}
            onPress={() => go('/service/support')}
            last
          />
        </Group>

        <Pressable onPress={lock} accessibilityRole="button" style={[s.card, s.logout]}>
          <Ionicons name="log-out-outline" size={20} color="#B42318" />
          <Text style={s.logoutText}>{L('Шығу', 'Выйти', 'Log out')}</Text>
        </Pressable>
        <Text style={s.version}>
          KBM Live · {L('нұсқа', 'версия', 'version')} {Constants.expoConfig?.version ?? '1.0.0'}
        </Text>
      </ScrollView>
      {sheet ? <PhotoSheet onClose={() => setSheet(false)} /> : null}
    </View>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ marginTop: 22 }}>
      <Text style={s.groupTitle} accessibilityRole="header">
        {title}
      </Text>
      <View style={[s.card, { paddingVertical: 4 }]}>{children}</View>
    </View>
  );
}

function Row({
  icon,
  title,
  value,
  badge,
  warn,
  onPress,
  last,
}: {
  icon: IconName;
  title: string;
  value?: string;
  badge?: number;
  warn?: boolean;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={[s.row, !last && s.divider]}>
      <View style={s.icon}>
        <Ionicons name={icon} size={22} color={colors.blue} />
      </View>
      <Text style={[s.rowTitle, { flex: 1 }]} numberOfLines={1}>
        {title}
      </Text>
      {value ? (
        <Text style={[s.value, warn && { color: colors.warn, fontWeight: '600' }]} numberOfLines={1}>
          {value}
        </Text>
      ) : null}
      {badge ? (
        <View style={s.badge}>
          <Text style={s.badgeText}>{badge}</Text>
        </View>
      ) : null}
      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
  );
}

function Toggle({
  k,
  icon,
  title,
  settings,
  onChange,
}: {
  k: keyof Settings;
  icon: IconName;
  title: string;
  settings: Settings;
  onChange: (k: keyof Settings, v: boolean) => void;
}) {
  return (
    <View style={[s.row, s.divider]}>
      <View style={s.icon}>
        <Ionicons name={icon} size={22} color={colors.blue} />
      </View>
      <Text style={[s.rowTitle, { flex: 1 }]}>{title}</Text>
      <Switch
        value={settings[k]}
        onValueChange={(v) => onChange(k, v)}
        trackColor={{ true: colors.blue, false: colors.border }}
        thumbColor={colors.white}
        accessibilityLabel={title}
      />
    </View>
  );
}

const s = StyleSheet.create({
  hero: { paddingHorizontal: 20, paddingBottom: 64 },
  heroRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  roleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  onDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#4ADE80' },
  roleText: { color: colors.white, fontSize: 14, fontWeight: '600' },
  bell: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 4,
    backgroundColor: '#C8371E',
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellBadgeText: { color: colors.white, fontSize: 11, fontWeight: '700' },
  heroTitle: { color: colors.white, fontSize: 34, fontWeight: '800', marginTop: 18, letterSpacing: -0.5 },
  card: {
    marginHorizontal: 16,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    shadowColor: colors.navy,
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  me: { marginTop: -44, flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  cam: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.blue,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meText: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 72 },
  name: { fontSize: 19, fontWeight: '800', color: colors.text },
  meSub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  ai: { marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  groupTitle: { marginHorizontal: 20, marginBottom: 8, fontSize: 15, fontWeight: '700', color: colors.muted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, minHeight: 60 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  icon: { width: 42, height: 42, borderRadius: 12, backgroundColor: colors.blueSoft, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  rowSub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  value: { fontSize: 14, color: colors.muted, maxWidth: 140 },
  badge: {
    minWidth: 26,
    height: 26,
    borderRadius: 13,
    paddingHorizontal: 6,
    backgroundColor: '#C8371E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: colors.white, fontSize: 13, fontWeight: '700' },
  logout: { marginTop: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 52 },
  logoutText: { color: '#B42318', fontSize: 16, fontWeight: '700' },
  version: { textAlign: 'center', color: colors.muted, fontSize: 12, marginTop: 14 },
});
