// Жаңа наряд: 4 қадам. Шаралар жұмыс түріне қарай өзі толтырылады.
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  gasLimits,
  gasOk,
  measureLabels,
  measuresTemplate,
  people,
  personById,
  workTypeById,
  workTypes,
  ME,
  type Gas,
  type Measure,
  type WorkTypeId,
} from '@/data/permits';
import type { Tr } from '@/i18n/strings';
import { useLanguage } from '@/i18n/LanguageContext';
import { usePermits } from '@/permits/PermitsContext';
import { Chip, PageHeader, PrimaryButton, Section, useL, useTxt } from '@/permits/ui';
import { colors, radius } from '@/theme/colors';

const SHOPS: Tr[] = [
  ['1-цех', 'Цех №1', 'Shop 1'],
  ['2-цех', 'Цех №2', 'Shop 2'],
  ['3-цех', 'Цех №3', 'Shop 3'],
  ['Электр цехы', 'Электроцех', 'Electrical shop'],
];
const OBJECTS = ['ГЗУ-14, ұңғыма 1207', 'Резервуар РВС-2000 №3', 'КТП-6/0,4 кВ №2', 'ҚСС-2 құбыр трассасы'];

export default function NewPermit() {
  const L = useL();
  const txt = useTxt();
  const { pick } = useLanguage();
  const { create } = usePermits();
  const insets = useSafeAreaInsets();

  const [step, setStep] = useState(0);
  const [type, setType] = useState<WorkTypeId>('fire');
  const [object, setObject] = useState('');
  const [shop, setShop] = useState(2);
  const [day, setDay] = useState<0 | 1>(0);
  const [shift, setShift] = useState<0 | 1>(0);
  const [desc, setDesc] = useState('');
  const [issuer, setIssuer] = useState('p1');
  const [performer, setPerformer] = useState('p2');
  const [approver, setApprover] = useState('p3');
  const [crew, setCrew] = useState<string[]>(['p2', 'p4']);
  const [measures, setMeasures] = useState<Measure[] | null>(null);
  const [gas, setGas] = useState({ h2s: '0', co: '2', lel: '0', o2: '20.9' });

  const wt = workTypeById(type);
  const ms = useMemo(() => measures ?? measuresTemplate(type, object), [measures, type, object]);
  const needGas = type !== 'height' && type !== 'earth' && type !== 'electric';
  const gasVal: Gas = { h2s: +gas.h2s || 0, co: +gas.co || 0, lel: +gas.lel || 0, o2: +gas.o2 || 0, takenAt: new Date().toISOString() };

  const steps = [
    L('Жұмыс', 'Работа', 'Work'),
    L('Адамдар', 'Люди', 'People'),
    L('Қауіпсіздік', 'Безопасность', 'Safety'),
    L('Тексеру', 'Проверка', 'Review'),
  ];
  const canNext = step === 0 ? object.trim().length > 1 : step === 2 ? (!needGas || gasOk(gasVal)) && ms.every((m) => m.done) : true;

  const submit = () => {
    const d = new Date();
    d.setDate(d.getDate() + day);
    const start = new Date(d);
    const end = new Date(d);
    if (shift === 0) {
      start.setHours(8, 0, 0, 0);
      end.setHours(20, 0, 0, 0);
    } else {
      start.setHours(20, 0, 0, 0);
      end.setDate(end.getDate() + 1);
      end.setHours(8, 0, 0, 0);
    }
    const id = create({
      kind: wt.kind,
      workType: type,
      object: object.trim(),
      shop: SHOPS[shop],
      description: desc.trim() || wt.name,
      start: start.toISOString(),
      end: end.toISOString(),
      steps: [
        { role: 'issuer', personId: issuer },
        { role: 'admitter', personId: ME },
        { role: 'performer', personId: performer },
        { role: 'approver', personId: approver },
      ],
      brigade: crew.map((personId) => ({ personId, briefed: false })),
      measures: ms,
      gas: needGas ? gasVal : undefined,
      photos: { before: false, during: false, after: false },
      loto:
        type === 'electric' || type === 'fire'
          ? [{ point: `${object.trim()} — ${L('негізгі ажыратқыш', 'основной отключающий аппарат', 'main isolator')}`, locked: true }]
          : [],
    });
    router.replace(`/permits/${id}`);
  };

  const toggleMeasure = (id: string) => setMeasures(ms.map((m) => (m.id === id ? { ...m, done: !m.done } : m)));

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader title={L('Жаңа наряд-рұқсат', 'Новый наряд-допуск', 'New work permit')} subtitle={`${step + 1} / 4 · ${steps[step]}`} />
      <View style={s.progress}>
        {steps.map((label, i) => (
          <View key={label} style={{ flex: 1, gap: 6 }}>
            <View style={[s.bar, { backgroundColor: i <= step ? colors.navy : colors.border }]} />
            <Text style={[s.barLabel, i === step && { color: colors.navy, fontWeight: '700' }]} numberOfLines={1}>
              {label}
            </Text>
          </View>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 110 + insets.bottom }} keyboardShouldPersistTaps="handled">
        {step === 0 && (
          <>
            <Section title={L('Жұмыс түрі', 'Вид работ', 'Type of work')}>
              <View style={s.typeGrid}>
                {workTypes.map((w) => {
                  const on = w.id === type;
                  return (
                    <Pressable
                      key={w.id}
                      onPress={() => {
                        setType(w.id);
                        setMeasures(null);
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ selected: on }}
                      style={[s.type, on && { borderColor: w.color, backgroundColor: w.soft }]}
                    >
                      <Ionicons name={w.icon} size={26} color={w.color} />
                      <Text style={s.typeText}>{pick(w.name)}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </Section>
            <Section title={L('Жұмыс орны', 'Место работ', 'Location')}>
              <TextInput
                value={object}
                onChangeText={(v) => {
                  setObject(v);
                  setMeasures(null);
                }}
                placeholder={L('Объект, ұңғыма нөмірі…', 'Объект, номер скважины…', 'Object, well number…')}
                placeholderTextColor={colors.muted}
                style={s.input}
                accessibilityLabel={L('Жұмыс орны', 'Место работ', 'Location')}
              />
              <View style={s.wrap}>
                {OBJECTS.map((o) => (
                  <Chip
                    key={o}
                    label={o}
                    on={object === o}
                    onPress={() => {
                      setObject(o);
                      setMeasures(null);
                    }}
                    icon="location-outline"
                  />
                ))}
              </View>
              <Text style={s.label}>{L('Цех', 'Цех', 'Shop')}</Text>
              <View style={s.wrap}>
                {SHOPS.map((sh, i) => (
                  <Chip key={i} label={pick(sh)} on={shop === i} onPress={() => setShop(i)} />
                ))}
              </View>
              <Text style={s.label}>{L('Уақыты', 'Время', 'Time')}</Text>
              <View style={s.wrap}>
                <Chip label={L('Бүгін', 'Сегодня', 'Today')} on={day === 0} onPress={() => setDay(0)} />
                <Chip label={L('Ертең', 'Завтра', 'Tomorrow')} on={day === 1} onPress={() => setDay(1)} />
                <Chip label="08:00–20:00" on={shift === 0} onPress={() => setShift(0)} icon="sunny-outline" />
                <Chip label="20:00–08:00" on={shift === 1} onPress={() => setShift(1)} icon="moon-outline" />
              </View>
              <Text style={s.label}>{L('Жұмыс мазмұны', 'Содержание работ', 'Scope of work')}</Text>
              <TextInput
                value={desc}
                onChangeText={setDesc}
                placeholder={L('Қысқаша не істелетінін жазыңыз', 'Кратко опишите работы', 'Briefly describe the work')}
                placeholderTextColor={colors.muted}
                multiline
                style={[s.input, { minHeight: 80, textAlignVertical: 'top' }]}
                accessibilityLabel={L('Жұмыс мазмұны', 'Содержание работ', 'Scope of work')}
              />
            </Section>
          </>
        )}

        {step === 1 && (
          <>
            <Section title={L('Келісу тізбегі', 'Цепочка согласования', 'Approval chain')}>
              <Picker
                label={L('1. Наряд беруші', '1. Выдающий наряд', '1. Issuer')}
                ids={['p1', 'p7']}
                value={issuer}
                onChange={setIssuer}
              />
              <View style={s.fixed}>
                <Text style={s.label}>{L('2. Жұмысқа жіберуші', '2. Допускающий', '2. Admitter')}</Text>
                <Text style={s.fixedName}>
                  {personById(ME).name} ({L('сіз', 'вы', 'you')})
                </Text>
              </View>
              <Picker
                label={L('3. Жұмыс жүргізуші', '3. Производитель работ', '3. Work leader')}
                ids={['p2', 'p4', 'p5', 'p6']}
                value={performer}
                onChange={setPerformer}
              />
              <Picker
                label={L('4. Келісуші (ҚТ инженері)', '4. Согласующий (инженер ТБ)', '4. Approver (HSE)')}
                ids={['p3']}
                value={approver}
                onChange={setApprover}
              />
            </Section>
            <Section title={`${L('Бригада', 'Бригада', 'Crew')} · ${crew.length}`}>
              {people
                .filter((p) => p.id !== ME)
                .map((p) => {
                  const on = crew.includes(p.id);
                  return (
                    <Pressable
                      key={p.id}
                      onPress={() => setCrew((c) => (on ? c.filter((x) => x !== p.id) : [...c, p.id]))}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: on }}
                      style={s.crewRow}
                    >
                      <Ionicons name={on ? 'checkbox' : 'square-outline'} size={24} color={on ? colors.navy : colors.muted} />
                      <View style={{ flex: 1 }}>
                        <Text style={s.crewName}>{p.name}</Text>
                        <Text style={s.crewPos}>{pick(p.position)}</Text>
                      </View>
                    </Pressable>
                  );
                })}
              <Text style={s.hint}>
                {L(
                  'Әр мүше нұсқаманы өз телефонынан растайды',
                  'Каждый член бригады подтверждает инструктаж со своего телефона',
                  'Each crew member confirms the briefing on their own phone',
                )}
              </Text>
            </Section>
          </>
        )}

        {step === 2 && (
          <>
            <View style={s.smart}>
              <Ionicons name="sparkles-outline" size={18} color={colors.navy} />
              <Text style={s.smartText}>
                {L('Шаралар «', 'Меры заполнены автоматически по виду работ «', 'Measures pre-filled for “')}
                {pick(wt.name)}
                {L('» түріне қарай автоматты толтырылды. Тексеріп, белгілеңіз.', '». Проверьте и отметьте.', '”. Check and tick them.')}
              </Text>
            </View>
            {needGas ? (
              <Section title={L('Ауа ортасын талдау', 'Анализ воздушной среды', 'Gas test')}>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {(['h2s', 'co', 'lel', 'o2'] as const).map((k) => {
                    const v = +gas[k] || 0;
                    const ok = k === 'o2' ? v >= gasLimits.o2[0] && v <= gasLimits.o2[1] : v <= gasLimits[k];
                    return (
                      <View key={k} style={{ flex: 1 }}>
                        <Text style={s.gasLabel}>{k === 'h2s' ? 'H₂S' : k === 'o2' ? 'O₂' : k.toUpperCase()}</Text>
                        <TextInput
                          value={gas[k]}
                          onChangeText={(t) => setGas((g) => ({ ...g, [k]: t.replace(',', '.') }))}
                          keyboardType="decimal-pad"
                          style={[s.input, s.gasInput, !ok && { borderColor: '#B42318', color: '#B42318' }]}
                          accessibilityLabel={k}
                        />
                      </View>
                    );
                  })}
                </View>
                <Text style={[s.hint, !gasOk(gasVal) && { color: '#B42318', fontWeight: '700' }]}>
                  {gasOk(gasVal)
                    ? L(
                        'Норма шегінде. Жүйе мәнді нормадан асса, нарядты жібермейді.',
                        'В пределах нормы. При превышении система не даст отправить наряд.',
                        'Within limits. The system blocks the permit if a value is exceeded.',
                      )
                    : L(
                        'Нормадан асқан! Наряд жіберілмейді.',
                        'Превышение нормы! Наряд не может быть отправлен.',
                        'Above limit! The permit cannot be sent.',
                      )}
                </Text>
              </Section>
            ) : null}
            <Section
              title={L('Қауіпсіздік шаралары', 'Меры безопасности', 'Safety measures')}
              right={
                <Pressable onPress={() => setMeasures(ms.map((m) => ({ ...m, done: true })))} accessibilityRole="button" hitSlop={8}>
                  <Text style={s.counter}>
                    {ms.filter((m) => m.done).length}/{ms.length} · {L('Барлығын белгілеу', 'Отметить все', 'Tick all')}
                  </Text>
                </Pressable>
              }
            >
              {ms.map((m, i) => {
                const meta = measureLabels.find((x) => x.id === m.id)!;
                return (
                  <Pressable
                    key={m.id}
                    onPress={() => toggleMeasure(m.id)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: m.done }}
                    style={[s.measure, i < ms.length - 1 && s.divider]}
                  >
                    <Ionicons name={m.done ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={m.done ? colors.ok : colors.muted} />
                    <View style={{ flex: 1 }}>
                      <Text style={s.measureLabel}>
                        {meta.n} {pick(meta.label)}
                      </Text>
                      <Text style={s.measureValue}>{txt(m.value) || '—'}</Text>
                    </View>
                  </Pressable>
                );
              })}
              {!ms.every((m) => m.done) ? (
                <Text style={[s.hint, { color: colors.warn, fontWeight: '600' }]}>
                  {L(
                    'Әрі қарай өту үшін барлық шараны белгілеңіз.',
                    'Чтобы продолжить, отметьте все меры.',
                    'Tick every measure to continue.',
                  )}
                </Text>
              ) : null}
            </Section>
          </>
        )}

        {step === 3 && (
          <Section title={L('Нарядты тексеріңіз', 'Проверьте наряд', 'Review the permit')}>
            <Row k={L('Жұмыс түрі', 'Вид работ', 'Type')} v={pick(wt.name)} />
            <Row k={L('Жұмыс орны', 'Место', 'Location')} v={`${object} · ${pick(SHOPS[shop])}`} />
            <Row
              k={L('Уақыты', 'Время', 'Time')}
              v={`${day === 0 ? L('Бүгін', 'Сегодня', 'Today') : L('Ертең', 'Завтра', 'Tomorrow')} · ${shift === 0 ? '08:00–20:00' : '20:00–08:00'}`}
            />
            <Row k={L('Наряд беруші', 'Выдающий', 'Issuer')} v={personById(issuer).name} />
            <Row k={L('Жұмыс жүргізуші', 'Производитель работ', 'Work leader')} v={personById(performer).name} />
            <Row k={L('Келісуші', 'Согласующий', 'Approver')} v={personById(approver).name} />
            <Row k={L('Бригада', 'Бригада', 'Crew')} v={`${crew.length} ${L('адам', 'чел.', 'people')}`} />
            <Row k={L('Шаралар', 'Меры', 'Measures')} v={`${ms.filter((m) => m.done).length}/${ms.length}`} />
            {needGas ? (
              <Row k={L('Газ талдау', 'Газоанализ', 'Gas test')} v={gasOk(gasVal) ? L('Норма', 'Норма', 'OK') : '!'} last />
            ) : null}
            <View style={s.push}>
              <Ionicons name="notifications-outline" size={18} color={colors.navy} />
              <Text style={s.pushText}>
                {L('Жіберген соң ', 'После отправки ', 'After sending, ')}
                {personById(issuer).name}
                {L(
                  ' push-хабарлама алады және телефонынан қол қояды.',
                  ' получит push-уведомление и подпишет с телефона.',
                  ' gets a push notification and signs from their phone.',
                )}
              </Text>
            </View>
          </Section>
        )}
      </ScrollView>

      <View style={[s.footer, { paddingBottom: insets.bottom + 12 }]}>
        {step > 0 ? <PrimaryButton label={L('Артқа', 'Назад', 'Back')} tone="ghost" onPress={() => setStep(step - 1)} /> : null}
        {step < 3 ? (
          <PrimaryButton
            label={L('Әрі қарай', 'Далее', 'Next')}
            icon="arrow-forward"
            disabled={!canNext}
            onPress={() => setStep(step + 1)}
          />
        ) : (
          <PrimaryButton
            label={L('Келісуге жіберу', 'Отправить на согласование', 'Send for approval')}
            icon="paper-plane-outline"
            tone="warn"
            onPress={submit}
          />
        )}
      </View>
    </View>
  );
}

function Picker({ label, ids, value, onChange }: { label: string; ids: string[]; value: string; onChange: (id: string) => void }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={s.label}>{label}</Text>
      <View style={s.wrap}>
        {ids.map((id) => (
          <Chip key={id} label={personById(id).name} on={value === id} onPress={() => onChange(id)} icon="person-outline" />
        ))}
      </View>
    </View>
  );
}

function Row({ k, v, last }: { k: string; v: string; last?: boolean }) {
  return (
    <View style={[s.row, !last && s.divider]}>
      <Text style={s.rowK}>{k}</Text>
      <Text style={s.rowV}>{v}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  progress: { flexDirection: 'row', gap: 6, paddingHorizontal: 16, paddingTop: 12, backgroundColor: colors.white, paddingBottom: 10 },
  bar: { height: 4, borderRadius: 2 },
  barLabel: { fontSize: 11, color: colors.muted },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  type: {
    width: '31.5%',
    flexGrow: 1,
    minHeight: 88,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 8,
  },
  typeText: { fontSize: 12, fontWeight: '600', color: colors.text, textAlign: 'center' },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.white,
  },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  label: { fontSize: 13, fontWeight: '700', color: colors.muted, marginTop: 14 },
  fixed: { marginBottom: 12 },
  fixedName: { fontSize: 15, fontWeight: '600', color: colors.text, marginTop: 8 },
  crewRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 },
  crewName: { fontSize: 15, fontWeight: '600', color: colors.text },
  crewPos: { fontSize: 12, color: colors.muted },
  hint: { fontSize: 12, color: colors.muted, marginTop: 10, lineHeight: 17 },
  smart: {
    flexDirection: 'row',
    gap: 10,
    marginHorizontal: 16,
    marginTop: 16,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.blueSoft,
  },
  smartText: { flex: 1, fontSize: 13, color: colors.navy, lineHeight: 18 },
  gasLabel: { fontSize: 12, fontWeight: '700', color: colors.muted, marginBottom: 6, textAlign: 'center' },
  gasInput: { textAlign: 'center', fontWeight: '700', paddingHorizontal: 4 },
  counter: { fontSize: 13, fontWeight: '700', color: colors.ok },
  measure: { flexDirection: 'row', gap: 10, paddingVertical: 10, alignItems: 'flex-start' },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  measureLabel: { fontSize: 14, fontWeight: '600', color: colors.text },
  measureValue: { fontSize: 13, color: colors.muted, marginTop: 2, lineHeight: 18 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 10 },
  rowK: { fontSize: 14, color: colors.muted },
  rowV: { fontSize: 14, fontWeight: '600', color: colors.text, flexShrink: 1, textAlign: 'right' },
  push: { flexDirection: 'row', gap: 10, marginTop: 12, padding: 12, borderRadius: 12, backgroundColor: colors.blueSoft },
  pushText: { flex: 1, fontSize: 13, color: colors.navy, lineHeight: 18 },
  footer: {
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
});
