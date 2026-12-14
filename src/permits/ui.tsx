// Наряд модулінің ортақ элементтері
import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { statusInfo, workTypeById, type Permit, type PermitStatus, type Text as T } from '@/data/permits';
import { useLanguage } from '@/i18n/LanguageContext';
import type { Lang } from '@/i18n/strings';
import { colors, radius } from '@/theme/colors';

export function useTxt() {
  const { pick } = useLanguage();
  return (v: T) => (typeof v === 'string' ? v : pick(v));
}

/** Үш тілдегі мәтінді тікелей жазу үшін: L('Қаз', 'Рус', 'Eng') */
export function useL() {
  const { lang } = useLanguage();
  const i = lang === 'ru' ? 1 : lang === 'en' ? 2 : 0;
  return (kk: string, ru: string, en: string) => [kk, ru, en][i];
}

export function fmtTime(iso: string) {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
export function fmtDay(iso: string, lang: Lang) {
  const d = new Date(iso);
  const today = new Date();
  const y = new Date();
  y.setDate(today.getDate() - 1);
  const t = new Date();
  t.setDate(today.getDate() + 1);
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  const i = lang === 'ru' ? 1 : lang === 'en' ? 2 : 0;
  if (same(d, today)) return ['Бүгін', 'Сегодня', 'Today'][i];
  if (same(d, y)) return ['Кеше', 'Вчера', 'Yesterday'][i];
  if (same(d, t)) return ['Ертең', 'Завтра', 'Tomorrow'][i];
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function StatusPill({ status, mine }: { status: PermitStatus; mine?: boolean }) {
  const { pick } = useLanguage();
  const L = useL();
  const s = statusInfo[status];
  if (mine) {
    return (
      <View style={[styles.pill, { backgroundColor: colors.warn }]}>
        <Text style={[styles.pillText, { color: colors.white }]}>{L('Қолыңыз керек', 'Нужна подпись', 'Your signature')}</Text>
      </View>
    );
  }
  return (
    <View style={[styles.pill, { backgroundColor: s.soft }]}>
      <Text style={[styles.pillText, { color: s.color }]}>{pick(s.label)}</Text>
    </View>
  );
}

export function WorkIcon({ permit, size = 44 }: { permit: Permit; size?: number }) {
  const wt = workTypeById(permit.workType);
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        backgroundColor: wt.soft,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Ionicons name={wt.icon} size={size * 0.5} color={wt.color} />
    </View>
  );
}

/** Ақ тақырыбы бар ішкі бет (артқа батырмасымен) */
export function PageHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  const insets = useSafeAreaInsets();
  const L = useL();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
      <View style={styles.headerRow}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          accessibilityRole="button"
          accessibilityLabel={L('Артқа', 'Назад', 'Back')}
          style={styles.back}
        >
          <Ionicons name="chevron-back" size={24} color={colors.navy} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {right}
      </View>
    </View>
  );
}

export function Section({ title, children, right }: { title: string; children: ReactNode; right?: ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle} accessibilityRole="header">
          {title}
        </Text>
        {right}
      </View>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

export function Chip({
  label,
  on,
  onPress,
  icon,
}: {
  label: string;
  on: boolean;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      style={[styles.chip, on ? { backgroundColor: colors.navy, borderColor: colors.navy } : null]}
    >
      {icon ? <Ionicons name={icon} size={16} color={on ? colors.white : colors.muted} /> : null}
      <Text style={[styles.chipText, { color: on ? colors.white : colors.text }]}>{label}</Text>
    </Pressable>
  );
}

export function PrimaryButton({
  label,
  onPress,
  icon,
  tone = 'navy',
  disabled,
}: {
  label: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  tone?: 'navy' | 'warn' | 'ok' | 'ghost';
  disabled?: boolean;
}) {
  const bg = tone === 'warn' ? colors.warn : tone === 'ok' ? colors.ok : tone === 'ghost' ? colors.white : colors.navy;
  const fg = tone === 'ghost' ? colors.navy : colors.white;
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={[
        styles.btn,
        { backgroundColor: bg, opacity: disabled ? 0.45 : 1 },
        tone === 'ghost' && { borderWidth: 1, borderColor: colors.border },
      ]}
    >
      {icon ? <Ionicons name={icon} size={20} color={fg} /> : null}
      <Text style={[styles.btnText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  pill: { alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  pillText: { fontSize: 11, fontWeight: '700' },
  header: {
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: 8,
    paddingBottom: 10,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 13, color: colors.muted, marginTop: 1 },
  section: { paddingHorizontal: 16, paddingTop: 18 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  card: { backgroundColor: colors.card, borderRadius: radius.md, padding: 14 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  chipText: { fontSize: 14, fontWeight: '600' },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 52,
    borderRadius: 14,
    paddingHorizontal: 18,
    flex: 1,
  },
  btnText: { fontSize: 16, fontWeight: '700' },
});
