// Наряд карточкасы: келісу барысы, шаралар, бригада, фото, LOTO, қол қою
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { gasLimits, gasOk, measureLabels, needsMySignature, personById, roleLabel, workTypeById, ME, type Permit } from '@/data/permits';
import { useLanguage } from '@/i18n/LanguageContext';
import { signAlertId, useNotifications } from '@/notifications/NotificationsContext';
import { usePermits } from '@/permits/PermitsContext';
import { SignSheet } from '@/permits/SignSheet';
import { signAppLabel } from '@/permits/egovSign';
import { Chip, PageHeader, PrimaryButton, Section, StatusPill, WorkIcon, fmtDay, fmtTime, useL, useTxt } from '@/permits/ui';
import { colors, radius } from '@/theme/colors';

type Tab = 'main' | 'safety' | 'crew' | 'site';

export default function PermitScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { get, sign, reject, close } = usePermits();
  const L = useL();
  const p = id ? get(id) : undefined;
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('main');
  const [sheet, setSheet] = useState<null | 'sign' | 'reject'>(null);
  const [qr, setQr] = useState(false);
  const [needPhoto, setNeedPhoto] = useState(false);
  const { markRead } = useNotifications();

  // Нарядты ашу — оған қатысты хабарламаны оқу деген сөз
  useEffect(() => {
    if (id) markRead(signAlertId(id));
  }, [id, markRead]);

  if (!p) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <PageHeader title={L('Наряд табылмады', 'Наряд не найден', 'Permit not found')} />
      </View>
    );
  }
  const mine = needsMySignature(p);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader title={p.id} subtitle={p.object} right={<StatusPill status={p.status} mine={mine} />} />
      <ScrollView contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}>
        <Hero p={p} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.tabs}>
          <Chip label={L('Жалпы', 'Общее', 'Overview')} on={tab === 'main'} onPress={() => setTab('main')} />
          <Chip label={L('Қауіпсіздік', 'Безопасность', 'Safety')} on={tab === 'safety'} onPress={() => setTab('safety')} />
          <Chip label={`${L('Бригада', 'Бригада', 'Crew')} · ${p.brigade.length}`} on={tab === 'crew'} onPress={() => setTab('crew')} />
          <Chip label={L('Фото және LOTO', 'Фото и LOTO', 'Photos & LOTO')} on={tab === 'site'} onPress={() => setTab('site')} />
        </ScrollView>
        {tab === 'main' && <Overview p={p} />}
        {tab === 'safety' && <Safety p={p} />}
        {tab === 'crew' && <Crew p={p} />}
        {tab === 'site' && needPhoto && !p.photos.after ? (
          <View style={s.warnBox}>
            <Ionicons name="camera-outline" size={18} color={colors.warn} />
            <Text style={s.warnText}>
              {L(
                'Нарядты жабу үшін «Аяқталғаннан кейін» фотосын түсіріңіз.',
                'Чтобы закрыть наряд, сделайте фото «После».',
                'Take the “After” photo to close the permit.',
              )}
            </Text>
          </View>
        ) : null}
        {tab === 'site' && <Site p={p} />}
      </ScrollView>

      <View style={[s.bar, { paddingBottom: insets.bottom + 12 }]}>
        {mine ? (
          <>
            <PrimaryButton label={L('Қайтару', 'Отклонить', 'Reject')} tone="ghost" icon="close" onPress={() => setSheet('reject')} />
            <PrimaryButton label={L('Қол қою', 'Подписать', 'Sign')} tone="warn" icon="create-outline" onPress={() => setSheet('sign')} />
          </>
        ) : p.status === 'approved' ? (
          <>
            <PrimaryButton
              label={L('Наряд QR', 'QR наряда', 'Permit QR')}
              tone="ghost"
              icon="qr-code-outline"
              onPress={() => setQr(true)}
            />
            <PrimaryButton
              label={L('Жұмысты аяқтау', 'Закрыть наряд', 'Close permit')}
              tone="ok"
              icon="checkmark-done"
              onPress={() => {
                if (p.photos.after) close(p.id);
                else {
                  setTab('site');
                  setNeedPhoto(true);
                }
              }}
            />
          </>
        ) : (
          <PrimaryButton label={L('Наряд QR', 'QR наряда', 'Permit QR')} tone="ghost" icon="qr-code-outline" onPress={() => setQr(true)} />
        )}
      </View>

      {sheet ? (
        <SignSheet
          key={sheet}
          permit={p}
          visible
          mode={sheet}
          onClose={() => setSheet(null)}
          onSign={(via) => sign(p.id, via)}
          onReject={(c) => reject(p.id, c)}
        />
      ) : null}
      <QrModal p={p} visible={qr} onClose={() => setQr(false)} />
    </View>
  );
}

function Hero({ p }: { p: Permit }) {
  const { pick, lang } = useLanguage();
  const L = useL();
  const txt = useTxt();
  const wt = workTypeById(p.workType);
  const now = useNow();
  const left = new Date(p.end).getTime() - now;
  const h = Math.floor(left / 3600000);
  const m = Math.floor((left % 3600000) / 60000);
  return (
    <View style={s.hero}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <WorkIcon permit={p} size={52} />
        <View style={{ flex: 1 }}>
          <Text style={s.heroKind}>
            {p.kind === 'RVE'
              ? L('Электр қондырғылары', 'Электроустановки', 'Electrical')
              : L('Жоғары қауіпті', 'Повышенной опасности', 'High-risk')}
          </Text>
          <Text style={s.heroTitle}>{pick(wt.name)}</Text>
        </View>
      </View>
      <Text style={s.heroDesc}>{txt(p.description)}</Text>
      <View style={s.heroMeta}>
        <Meta icon="location-outline" text={`${p.object} · ${pick(p.shop)}`} />
        <Meta icon="time-outline" text={`${fmtDay(p.start, lang)} · ${fmtTime(p.start)}–${fmtTime(p.end)}`} />
      </View>
      {p.status === 'approved' && left > 0 ? (
        <View style={s.timer}>
          <Ionicons name="hourglass-outline" size={16} color={colors.ok} />
          <Text style={s.timerText}>
            {L('Наряд жабылғанға дейін', 'До окончания наряда', 'Time left')}: {h} {L('сағ', 'ч', 'h')} {m} {L('мин', 'мин', 'min')}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);
  return now;
}

function Meta({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Ionicons name={icon} size={16} color={colors.muted} />
      <Text style={{ fontSize: 13, color: colors.muted, flexShrink: 1 }}>{text}</Text>
    </View>
  );
}

function Overview({ p }: { p: Permit }) {
  const { pick, lang } = useLanguage();
  const L = useL();
  const firstWaiting = p.steps.find((x) => !x.signedAt);
  return (
    <Section title={L('Келісу барысы', 'Ход согласования', 'Approval flow')}>
      {p.steps.map((step, i) => {
        const person = personById(step.personId);
        const isWaiting = p.status === 'pending' && step === firstWaiting;
        const color = step.rejected ? '#B42318' : step.signedAt ? colors.ok : isWaiting ? colors.warn : colors.border;
        const icon = step.rejected ? 'close' : step.signedAt ? 'checkmark' : isWaiting ? 'ellipsis-horizontal' : 'remove';
        return (
          <View key={i} style={s.step}>
            <View style={{ alignItems: 'center' }}>
              <View style={[s.stepDot, { backgroundColor: color }]}>
                <Ionicons name={icon} size={14} color={colors.white} />
              </View>
              {i < p.steps.length - 1 ? (
                <View style={[s.stepLine, { backgroundColor: step.signedAt ? colors.ok : colors.border }]} />
              ) : null}
            </View>
            <View style={{ flex: 1, paddingBottom: 14 }}>
              <Text style={s.stepRole}>
                {i + 1}. {pick(roleLabel[step.role])}
              </Text>
              <Text style={s.stepName}>
                {person.name}
                {person.id === ME ? ` (${L('сіз', 'вы', 'you')})` : ''}
              </Text>
              <Text
                style={[
                  s.stepState,
                  { color: step.rejected ? '#B42318' : step.signedAt ? colors.ok : isWaiting ? colors.warn : colors.muted },
                ]}
              >
                {step.rejected
                  ? `${L('Қайтарды', 'Отклонил', 'Rejected')}: ${step.comment ?? ''}`
                  : step.signedAt
                    ? `${L('ЭЦҚ қойылды', 'Подписано ЭЦП', 'Signed with e-signature')}${step.signedVia ? ` (${signAppLabel[step.signedVia]})` : ''} · ${fmtDay(step.signedAt, lang)} ${fmtTime(step.signedAt)}`
                    : isWaiting
                      ? L('Қол қоюды күтуде · push жіберілді', 'Ожидает подписи · push отправлен', 'Awaiting signature · push sent')
                      : L('Кезекте', 'В очереди', 'Queued')}
              </Text>
            </View>
          </View>
        );
      })}
    </Section>
  );
}

function Safety({ p }: { p: Permit }) {
  const { pick } = useLanguage();
  const L = useL();
  const txt = useTxt();
  const g = p.gas;
  return (
    <>
      {g ? (
        <Section
          title={L('Ауа ортасын талдау', 'Анализ воздушной среды', 'Gas test')}
          right={<Text style={{ fontSize: 12, color: colors.muted }}>{fmtTime(g.takenAt)}</Text>}
        >
          <View style={[s.gasBanner, { backgroundColor: gasOk(g) ? colors.okSoft : '#FDECEC' }]}>
            <Ionicons name={gasOk(g) ? 'shield-checkmark' : 'warning'} size={18} color={gasOk(g) ? colors.ok : '#B42318'} />
            <Text style={{ color: gasOk(g) ? colors.ok : '#B42318', fontWeight: '700', fontSize: 14 }}>
              {gasOk(g)
                ? L('Норма шегінде', 'В пределах нормы', 'Within limits')
                : L('Нормадан асқан!', 'Превышение нормы!', 'Above limit!')}
            </Text>
          </View>
          <View style={s.gasGrid}>
            <Gas label="H₂S" value={`${g.h2s}`} unit="ppm" ok={g.h2s <= gasLimits.h2s} />
            <Gas label="CO" value={`${g.co}`} unit="ppm" ok={g.co <= gasLimits.co} />
            <Gas label="LEL" value={`${g.lel}`} unit="%" ok={g.lel <= gasLimits.lel} />
            <Gas label="O₂" value={`${g.o2}`} unit="%" ok={g.o2 >= gasLimits.o2[0] && g.o2 <= gasLimits.o2[1]} />
          </View>
        </Section>
      ) : null}
      <Section title={L('Қауіпсіздік шаралары', 'Меры безопасности', 'Safety measures')}>
        {p.measures.map((m, i) => {
          const meta = measureLabels.find((x) => x.id === m.id)!;
          return (
            <View key={m.id} style={[s.measure, i < p.measures.length - 1 && s.divider]}>
              <Ionicons name={m.done ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={m.done ? colors.ok : colors.muted} />
              <View style={{ flex: 1 }}>
                <Text style={s.measureLabel}>
                  {meta.n} {pick(meta.label)}
                </Text>
                <Text style={s.measureValue}>{txt(m.value) || '—'}</Text>
              </View>
            </View>
          );
        })}
      </Section>
    </>
  );
}

function Gas({ label, value, unit, ok }: { label: string; value: string; unit: string; ok: boolean }) {
  return (
    <View style={[s.gas, { borderColor: ok ? colors.border : '#B42318' }]}>
      <Text style={s.gasLabel}>{label}</Text>
      <Text style={[s.gasValue, { color: ok ? colors.text : '#B42318' }]}>{value}</Text>
      <Text style={s.gasUnit}>{unit}</Text>
    </View>
  );
}

function Crew({ p }: { p: Permit }) {
  const { pick } = useLanguage();
  const L = useL();
  return (
    <Section title={L('Бригада құрамы', 'Состав бригады', 'Crew')}>
      {p.brigade.map((b, i) => {
        const person = personById(b.personId);
        return (
          <View key={b.personId} style={[s.person, i < p.brigade.length - 1 && s.divider]}>
            <View style={s.avatar}>
              <Text style={s.avatarText}>{person.initials}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.personName}>{person.name}</Text>
              <Text style={s.personPos}>{pick(person.position)}</Text>
            </View>
            <View style={[s.brief, { backgroundColor: b.briefed ? colors.okSoft : colors.warnSoft }]}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: b.briefed ? colors.ok : colors.warn }}>
                {b.briefed ? L('Нұсқама ✓', 'Инструктаж ✓', 'Briefed ✓') : L('Нұсқама жоқ', 'Без инструктажа', 'Not briefed')}
              </Text>
            </View>
          </View>
        );
      })}
    </Section>
  );
}

function Site({ p }: { p: Permit }) {
  const L = useL();
  const { setPhoto } = usePermits();
  const slots: { key: 'before' | 'during' | 'after'; label: string }[] = [
    { key: 'before', label: L('Басталар алдында', 'До начала', 'Before') },
    { key: 'during', label: L('Жұмыс кезінде', 'В процессе', 'During') },
    { key: 'after', label: L('Аяқталғаннан кейін', 'После', 'After') },
  ];
  return (
    <>
      <Section title={L('Фотофиксация', 'Фотофиксация', 'Photo record')}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {slots.map((sl) => {
            const has = p.photos[sl.key];
            return (
              <Pressable
                key={sl.key}
                onPress={() => setPhoto(p.id, sl.key)}
                accessibilityRole="button"
                style={[s.photo, has && { backgroundColor: colors.okSoft, borderStyle: 'solid', borderColor: colors.ok }]}
              >
                <Ionicons name={has ? 'image' : 'camera-outline'} size={26} color={has ? colors.ok : colors.muted} />
                <Text style={s.photoText}>{sl.label}</Text>
                <Text style={[s.photoText, { fontWeight: '700', color: has ? colors.ok : colors.blue }]}>
                  {has ? L('Жүктелді', 'Загружено', 'Uploaded') : L('Түсіру', 'Снять', 'Take')}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={s.hint}>
          {L(
            'Фото уақыт пен GPS белгісімен сақталады',
            'Фото сохраняются с отметкой времени и GPS',
            'Photos are stamped with time and GPS',
          )}
        </Text>
      </Section>
      <Section title="LOTO">
        {p.loto.length === 0 ? (
          <Text style={s.hint}>
            {L('Энергия көздерін бұғаттау қажет емес', 'Блокировка источников энергии не требуется', 'No energy isolation required')}
          </Text>
        ) : (
          p.loto.map((l, i) => (
            <View key={i} style={[s.measure, i < p.loto.length - 1 && s.divider]}>
              <Ionicons name={l.locked ? 'lock-closed' : 'lock-open-outline'} size={22} color={l.locked ? colors.warn : colors.ok} />
              <View style={{ flex: 1 }}>
                <Text style={s.measureLabel}>{l.point}</Text>
                <Text style={s.measureValue}>
                  {l.locked ? L('Бұғатталған', 'Заблокировано', 'Locked') : L('Ашылған', 'Разблокировано', 'Unlocked')}
                </Text>
              </View>
            </View>
          ))
        )}
      </Section>
    </>
  );
}

function QrModal({ p, visible, onClose }: { p: Permit; visible: boolean; onClose: () => void }) {
  const L = useL();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={s.qrBackdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel={L('Жабу', 'Закрыть', 'Close')}>
        <View style={s.qrCard}>
          <Text style={s.qrTitle}>{p.id}</Text>
          <Ionicons name="qr-code" size={200} color={colors.navy} />
          <Text style={s.qrHint}>
            {L(
              'Инспектор осы QR-ды сканерлеп, нарядтың нақты күйін жұмыс орнында тексереді.',
              'Инспектор сканирует QR и проверяет актуальный статус наряда прямо на объекте.',
              'An inspector scans this QR to check the permit status on site.',
            )}
          </Text>
        </View>
      </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  warnBox: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.warnSoft,
  },
  warnText: { flex: 1, fontSize: 13, fontWeight: '600', color: colors.warn },
  hero: { backgroundColor: colors.white, padding: 16, gap: 10 },
  heroKind: { fontSize: 12, fontWeight: '700', color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  heroTitle: { fontSize: 20, fontWeight: '800', color: colors.text },
  heroDesc: { fontSize: 15, color: colors.text, lineHeight: 21 },
  heroMeta: { gap: 6 },
  timer: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.okSoft, borderRadius: 12, padding: 10 },
  timerText: { color: colors.ok, fontWeight: '700', fontSize: 13 },
  tabs: { gap: 8, paddingHorizontal: 16, paddingTop: 14 },
  step: { flexDirection: 'row', gap: 12 },
  stepDot: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  stepLine: { width: 2, flex: 1, marginVertical: 2 },
  stepRole: { fontSize: 12, fontWeight: '700', color: colors.muted },
  stepName: { fontSize: 15, fontWeight: '700', color: colors.text, marginTop: 2 },
  stepState: { fontSize: 13, marginTop: 2 },
  gasBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 12, marginBottom: 10 },
  gasGrid: { flexDirection: 'row', gap: 8 },
  gas: { flex: 1, borderWidth: 1, borderRadius: 12, padding: 10, alignItems: 'center' },
  gasLabel: { fontSize: 12, fontWeight: '700', color: colors.muted },
  gasValue: { fontSize: 20, fontWeight: '800', marginTop: 2 },
  gasUnit: { fontSize: 11, color: colors.muted },
  measure: { flexDirection: 'row', gap: 10, paddingVertical: 10, alignItems: 'flex-start' },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  measureLabel: { fontSize: 14, fontWeight: '600', color: colors.text },
  measureValue: { fontSize: 13, color: colors.muted, marginTop: 2, lineHeight: 18 },
  person: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.blueSoft, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.navy, fontWeight: '700' },
  personName: { fontSize: 15, fontWeight: '600', color: colors.text },
  personPos: { fontSize: 12, color: colors.muted, marginTop: 1 },
  brief: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  photo: {
    flex: 1,
    minHeight: 110,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 6,
  },
  photoText: { fontSize: 11, color: colors.muted, textAlign: 'center' },
  hint: { fontSize: 12, color: colors.muted, marginTop: 10 },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  qrBackdrop: { flex: 1, backgroundColor: 'rgba(15,27,45,0.55)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  qrCard: { backgroundColor: colors.white, borderRadius: radius.xl, padding: 24, alignItems: 'center', gap: 12, maxWidth: 360 },
  qrTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  qrHint: { fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 20 },
});
