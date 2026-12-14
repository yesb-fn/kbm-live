// Менің нарядтарым: сүзгілер + карточкалар
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { needsMySignature, personById, workTypeById, type Permit } from '@/data/permits';
import { useLanguage } from '@/i18n/LanguageContext';
import { usePermits } from '@/permits/PermitsContext';
import { Chip, PageHeader, StatusPill, WorkIcon, fmtDay, fmtTime, useL, useTxt } from '@/permits/ui';
import { colors, radius } from '@/theme/colors';

type Filter = 'mine' | 'active' | 'all' | 'closed';

export default function PermitsList() {
  const { permits, mine } = usePermits();
  const L = useL();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<Filter>(mine.length ? 'mine' : 'active');

  const list = useMemo(() => {
    switch (filter) {
      case 'mine':
        return permits.filter(needsMySignature);
      case 'active':
        return permits.filter((p) => p.status === 'pending' || p.status === 'approved');
      case 'closed':
        return permits.filter((p) => p.status === 'closed' || p.status === 'rejected');
      default:
        return permits;
    }
  }, [permits, filter]);

  const active = permits.filter((p) => p.status === 'approved').length;
  const pending = permits.filter((p) => p.status === 'pending').length;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader
        title={L('Наряд-рұқсат', 'Наряд-допуск', 'Work permits')}
        subtitle={L('Жоғары қауіпті жұмыстар', 'Работы повышенной опасности', 'High-risk work')}
      />
      <ScrollView contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}>
        <View style={st.stats}>
          <Stat n={mine.length} label={L('Қолыңыз керек', 'Нужна подпись', 'Need you')} color={colors.warn} />
          <Stat n={pending} label={L('Келісуде', 'Согласуются', 'In approval')} color={colors.navy} />
          <Stat n={active} label={L('Жұмыс жүруде', 'В работе', 'In progress')} color={colors.ok} />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.filters}>
          <Chip
            label={`${L('Қолым керек', 'Моя подпись', 'Mine')} · ${mine.length}`}
            on={filter === 'mine'}
            onPress={() => setFilter('mine')}
          />
          <Chip label={L('Белсенді', 'Активные', 'Active')} on={filter === 'active'} onPress={() => setFilter('active')} />
          <Chip label={L('Барлығы', 'Все', 'All')} on={filter === 'all'} onPress={() => setFilter('all')} />
          <Chip label={L('Мұрағат', 'Архив', 'Archive')} on={filter === 'closed'} onPress={() => setFilter('closed')} />
        </ScrollView>

        <View style={{ paddingHorizontal: 16, gap: 10 }}>
          {list.length === 0 && (
            <View style={st.empty}>
              <Ionicons name="checkmark-done-circle-outline" size={44} color={colors.ok} />
              <Text style={st.emptyText}>{L('Барлығы реттелген', 'Всё в порядке', 'All clear')}</Text>
            </View>
          )}
          {list.map((p) => (
            <PermitCard key={p.id} p={p} />
          ))}
        </View>
      </ScrollView>

      <View style={[st.fabWrap, { paddingBottom: insets.bottom + 16 }]}>
        <Pressable onPress={() => router.push('/permits/new')} accessibilityRole="button" style={st.fab}>
          <Ionicons name="add" size={24} color={colors.white} />
          <Text style={st.fabText}>{L('Жаңа наряд', 'Новый наряд', 'New permit')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Stat({ n, label, color }: { n: number; label: string; color: string }) {
  return (
    <View style={st.stat}>
      <Text style={[st.statN, { color }]}>{n}</Text>
      <Text style={st.statLabel} numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
}

function PermitCard({ p }: { p: Permit }) {
  const { pick, lang } = useLanguage();
  const txt = useTxt();
  const L = useL();
  const mine = needsMySignature(p);
  const wt = workTypeById(p.workType);
  const signed = p.steps.filter((s) => s.signedAt).length;
  const waiting = p.steps.find((s) => !s.signedAt);

  return (
    <Pressable
      onPress={() => router.push(`/permits/${p.id}`)}
      accessibilityRole="button"
      style={[st.card, mine && { borderColor: colors.warn, borderWidth: 1.5 }]}
    >
      <View style={st.cardTop}>
        <WorkIcon permit={p} />
        <View style={{ flex: 1 }}>
          <Text style={st.cardId}>{p.id}</Text>
          <Text style={st.cardTitle} numberOfLines={1}>
            {pick(wt.name)}
          </Text>
        </View>
        <StatusPill status={p.status} mine={mine} />
      </View>
      <Text style={st.cardObj} numberOfLines={1}>
        {p.object} · {pick(p.shop)}
      </Text>
      <Text style={st.cardDesc} numberOfLines={2}>
        {txt(p.description)}
      </Text>

      <View style={st.cardBottom}>
        <View style={st.meta}>
          <Ionicons name="time-outline" size={15} color={colors.muted} />
          <Text style={st.metaText}>
            {fmtDay(p.start, lang)} · {fmtTime(p.start)}–{fmtTime(p.end)}
          </Text>
        </View>
        <View style={st.progress} accessibilityLabel={`${signed}/${p.steps.length}`}>
          {p.steps.map((s, i) => (
            <View
              key={i}
              style={[
                st.seg,
                { backgroundColor: s.rejected ? '#B42318' : s.signedAt ? colors.ok : s === waiting ? colors.warn : colors.border },
              ]}
            />
          ))}
          <Text style={st.metaText}>
            {signed}/{p.steps.length}
          </Text>
        </View>
      </View>
      {p.status === 'pending' && waiting && !mine ? (
        <Text style={st.waiting}>
          {L('Күтуде', 'Ожидает', 'Waiting for')}: {personById(waiting.personId).name}
        </Text>
      ) : null}
    </Pressable>
  );
}

const st = StyleSheet.create({
  stats: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 16 },
  stat: { flex: 1, backgroundColor: colors.card, borderRadius: radius.md, padding: 12 },
  statN: { fontSize: 26, fontWeight: '800' },
  statLabel: { fontSize: 12, color: colors.muted, marginTop: 2 },
  filters: { gap: 8, paddingHorizontal: 16, paddingVertical: 14 },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 14, borderWidth: 1, borderColor: 'transparent' },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardId: { fontSize: 12, fontWeight: '700', color: colors.muted, letterSpacing: 0.3 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: 1 },
  cardObj: { marginTop: 10, fontSize: 14, fontWeight: '600', color: colors.text },
  cardDesc: { marginTop: 2, fontSize: 13, color: colors.muted, lineHeight: 18 },
  cardBottom: { marginTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 1 },
  metaText: { fontSize: 12, color: colors.muted },
  progress: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  seg: { width: 16, height: 6, borderRadius: 3 },
  waiting: { marginTop: 8, fontSize: 12, color: colors.muted },
  empty: { alignItems: 'center', padding: 32, gap: 8 },
  emptyText: { fontSize: 15, color: colors.muted, fontWeight: '600' },
  fabWrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  fab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.navy,
    paddingHorizontal: 22,
    minHeight: 54,
    borderRadius: 27,
    shadowColor: colors.navy,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  fabText: { color: colors.white, fontSize: 16, fontWeight: '700' },
});
