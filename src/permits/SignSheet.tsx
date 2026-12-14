// Қол қою: тексеру белгісі → кіру коды (иесін растау) → eGov mobile / eGov Business арқылы ЭЦҚ (прототипте симуляция)
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { type Permit, workTypeById } from '@/data/permits';
import { useLanguage } from '@/i18n/LanguageContext';
import { colors, radius } from '@/theme/colors';
import { PIN_LENGTH, useAuth } from '@/auth/AuthContext';
import { PinPad } from '@/auth/PinPad';
import { simulateEgovSign, signAppLabel, type SignApp } from './egovSign';
import { PrimaryButton, useL } from './ui';

type Mode = 'sign' | 'reject';

export function SignSheet({
  permit,
  visible,
  mode,
  onClose,
  onSign,
  onReject,
}: {
  permit: Permit;
  visible: boolean;
  mode: Mode;
  onClose: () => void;
  onSign: (via: SignApp) => void;
  onReject: (comment: string) => void;
}) {
  const L = useL();
  const { pick } = useLanguage();
  const [checked, setChecked] = useState(false);
  const [pin, setPin] = useState('');
  const [comment, setComment] = useState('');
  // form: тексеру + код → choose: ЭЦҚ қосымшасын таңдау → external: eGov-та қол қою (симуляция) → done
  const [state, setState] = useState<'form' | 'choose' | 'external' | 'done'>('form');
  const [app, setApp] = useState<SignApp>('egov');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { verify } = useAuth();

  const goEgov = async (a: SignApp) => {
    setApp(a);
    setState('external');
    // Нақты жүйеде: Linking.openURL(buildMgovSignLink(api1)) → eGov қосымшасы ашылады → қолтаңба серверге түседі
    await simulateEgovSign();
    setState('done');
    setTimeout(() => {
      onSign(a);
      onClose();
    }, 1300);
  };

  const onPin = async (v: string) => {
    if (!checked || busy || state !== 'form') return;
    setError(null);
    setPin(v);
    if (v.length < PIN_LENGTH) return;
    setBusy(true);
    const r = await verify(v); // қол қою коды = кіру коды
    setBusy(false);
    if (r.ok) setState('choose');
    else {
      setError(
        r.blockedUntil
          ? L('Тым көп қате. 30 секунд күтіңіз.', 'Слишком много ошибок. Подождите 30 секунд.', 'Too many attempts. Wait 30 seconds.')
          : L(
              `Код қате. Қалған әрекет: ${r.attemptsLeft}`,
              `Неверный код. Осталось попыток: ${r.attemptsLeft}`,
              `Wrong code. Attempts left: ${r.attemptsLeft}`,
            ),
      );
      setTimeout(() => setPin(''), 350);
    }
  };

  const wt = workTypeById(permit.workType);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.backdrop}>
        <View style={s.sheet}>
          <View style={s.grab} />
          {state === 'choose' ? (
            <View>
              <Text style={s.title}>{L('ЭЦҚ-мен қол қою', 'Подпись ЭЦП', 'Sign with e-signature')}</Text>
              <Text style={s.sub}>
                {L(
                  'Код дұрыс. Енді нарядқа ЭЦҚ қойылады: телефондағы eGov қосымшасы ашылады.',
                  'Код верный. Теперь наряд подписывается ЭЦП: откроется приложение eGov на телефоне.',
                  'Code accepted. Now the permit is signed with your e-signature in the eGov app.',
                )}
              </Text>
              {(['egov', 'egovBusiness'] as SignApp[]).map((a) => (
                <Pressable key={a} onPress={() => goEgov(a)} accessibilityRole="button" style={s.appBtn}>
                  <View style={s.appIcon}>
                    <Ionicons name={a === 'egov' ? 'phone-portrait-outline' : 'briefcase-outline'} size={22} color={colors.navy} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.appName}>{signAppLabel[a]}</Text>
                    <Text style={s.appSub}>
                      {a === 'egov'
                        ? L('Жеке тұлғаның ЭЦҚ', 'ЭЦП физического лица', 'Personal e-signature')
                        : L('Ұйым қызметкерінің ЭЦҚ', 'ЭЦП сотрудника организации', 'Employee e-signature')}
                    </Text>
                  </View>
                  <Ionicons name="open-outline" size={18} color={colors.muted} />
                </Pressable>
              ))}
              <View style={s.demoNote}>
                <Ionicons name="information-circle-outline" size={16} color={colors.muted} />
                <Text style={s.demoText}>
                  {L(
                    'Прототипте бұл қадам симуляция. Нақты қосу: Smart Bridge арқылы eGov QR/кросс-қол қою сервисі.',
                    'В прототипе этот шаг симулируется. Реальное подключение — через сервис QR/кросс-подписания eGov на Smart Bridge.',
                    'Simulated in the prototype. Production: eGov QR/cross-signing service via Smart Bridge.',
                  )}
                </Text>
              </View>
              <Pressable onPress={onClose} accessibilityRole="button" style={s.cancel}>
                <Text style={s.cancelText}>{L('Болдырмау', 'Отмена', 'Cancel')}</Text>
              </Pressable>
            </View>
          ) : state !== 'form' ? (
            <View style={s.center}>
              <View style={[s.bigIcon, { backgroundColor: state === 'done' ? colors.okSoft : colors.blueSoft }]}>
                <Ionicons
                  name={state === 'done' ? 'checkmark-circle' : 'open-outline'}
                  size={56}
                  color={state === 'done' ? colors.ok : colors.blue}
                />
              </View>
              <Text style={s.doneTitle}>
                {state === 'done'
                  ? L('ЭЦҚ қойылды', 'Подписано ЭЦП', 'Signed with e-signature')
                  : L(`${signAppLabel[app]} ашылды…`, `Открыт ${signAppLabel[app]}…`, `${signAppLabel[app]} opened…`)}
              </Text>
              {state === 'external' ? (
                <Text style={s.doneSub}>
                  {L(
                    'ЭЦҚ-мен қол қойып, KBM Live-қа оралыңыз. (Симуляция: 2 секундтан соң автоматты түрде.)',
                    'Подпишите ЭЦП и вернитесь в KBM Live. (Симуляция: автоматически через 2 секунды.)',
                    'Sign with your e-signature and come back. (Simulation: automatic in 2 seconds.)',
                  )}
                </Text>
              ) : null}
              {state === 'done' ? (
                <Text style={s.doneSub}>
                  {L('Кезек келесі қатысушыға жіберілді', 'Наряд передан следующему участнику', 'Sent to the next participant')}
                </Text>
              ) : null}
            </View>
          ) : mode === 'reject' ? (
            <View>
              <Text style={s.title}>{L('Нарядты қайтару', 'Отклонить наряд', 'Reject permit')}</Text>
              <Text style={s.sub}>
                {permit.id} · {pick(wt.name)}
              </Text>
              <TextInput
                value={comment}
                onChangeText={setComment}
                placeholder={L('Себебін жазыңыз (міндетті)', 'Укажите причину (обязательно)', 'Reason (required)')}
                placeholderTextColor={colors.muted}
                multiline
                style={s.input}
                accessibilityLabel={L('Себебі', 'Причина', 'Reason')}
              />
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                <PrimaryButton label={L('Болдырмау', 'Отмена', 'Cancel')} tone="ghost" onPress={onClose} />
                <PrimaryButton
                  label={L('Қайтару', 'Отклонить', 'Reject')}
                  tone="warn"
                  disabled={comment.trim().length < 3}
                  onPress={() => {
                    onReject(comment.trim());
                    onClose();
                  }}
                />
              </View>
            </View>
          ) : (
            <View>
              <Text style={s.title}>{L('Нарядқа қол қою', 'Подписание наряда', 'Sign permit')}</Text>
              <Text style={s.sub}>
                {permit.id} · {pick(wt.name)} · {permit.object}
              </Text>

              <Pressable
                onPress={() => setChecked((c) => !c)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked }}
                style={[s.check, checked && { borderColor: colors.ok, backgroundColor: colors.okSoft }]}
              >
                <Ionicons name={checked ? 'checkbox' : 'square-outline'} size={24} color={checked ? colors.ok : colors.muted} />
                <Text style={s.checkText}>
                  {L(
                    'Жұмыс орнын тексердім. Қауіпсіздік шаралары орындалды, бригадаға нұсқама берілді.',
                    'Я проверил место работ. Меры безопасности выполнены, бригада проинструктирована.',
                    'I checked the site. Safety measures are in place and the crew is briefed.',
                  )}
                </Text>
              </Pressable>

              <Text style={[s.pinLabel, !checked && { opacity: 0.4 }]}>
                {L('Кіру кодыңызды енгізіңіз', 'Введите ваш код входа', 'Enter your sign-in code')}
              </Text>
              <Text style={s.pinError}>{error ?? ' '}</Text>
              <PinPad
                value={pin}
                onChange={onPin}
                error={!!error}
                disabled={!checked || busy}
                deleteLabel={L('Өшіру', 'Стереть', 'Delete')}
              />
              <Pressable onPress={onClose} accessibilityRole="button" style={s.cancel}>
                <Text style={s.cancelText}>{L('Болдырмау', 'Отмена', 'Cancel')}</Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,27,45,0.45)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: 20,
    paddingBottom: 28,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },
  grab: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: colors.border, marginBottom: 14 },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  sub: { fontSize: 13, color: colors.muted, marginTop: 4 },
  check: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    marginTop: 16,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  checkText: { flex: 1, fontSize: 14, color: colors.text, lineHeight: 20 },
  pinError: { textAlign: 'center', color: '#B42318', fontSize: 13, fontWeight: '600', marginTop: 6, minHeight: 18 },
  pinLabel: { textAlign: 'center', marginTop: 18, fontSize: 14, fontWeight: '600', color: colors.text },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 14, marginTop: 10 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: colors.muted },
  pad: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12, paddingHorizontal: 20 },
  key: { width: '33.33%', height: 56, alignItems: 'center', justifyContent: 'center' },
  keyText: { fontSize: 24, fontWeight: '600', color: colors.text },
  cancel: { alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: 16 },
  cancelText: { fontSize: 15, fontWeight: '600', color: colors.muted },
  input: {
    marginTop: 14,
    minHeight: 96,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 12,
    fontSize: 16,
    color: colors.text,
    textAlignVertical: 'top',
  },
  appBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
    padding: 14,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    minHeight: 64,
  },
  appIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: colors.blueSoft, alignItems: 'center', justifyContent: 'center' },
  appName: { fontSize: 16, fontWeight: '700', color: colors.text },
  appSub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  demoNote: { flexDirection: 'row', gap: 6, marginTop: 14, padding: 10, borderRadius: 10, backgroundColor: '#F3F5F8' },
  demoText: { flex: 1, fontSize: 12, color: colors.muted, lineHeight: 17 },
  center: { alignItems: 'center', paddingVertical: 28 },
  bigIcon: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center' },
  doneTitle: { marginTop: 16, fontSize: 20, fontWeight: '800', color: colors.text },
  doneSub: { marginTop: 6, fontSize: 14, color: colors.muted, textAlign: 'center' },
});
