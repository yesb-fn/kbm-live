// Қол қою терезесі: тексеру белгісі + кіру коды (сол код тексеріледі)
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { type Permit, workTypeById } from '@/data/permits';
import { useLanguage } from '@/i18n/LanguageContext';
import { colors, radius } from '@/theme/colors';
import { PIN_LENGTH, useAuth } from '@/auth/AuthContext';
import { PinPad } from '@/auth/PinPad';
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
  onSign: () => void;
  onReject: (comment: string) => void;
}) {
  const L = useL();
  const { pick } = useLanguage();
  const [checked, setChecked] = useState(false);
  const [pin, setPin] = useState('');
  const [comment, setComment] = useState('');
  const [state, setState] = useState<'form' | 'checking' | 'done'>('form');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { verify } = useAuth();

  const finish = () => {
    setState('checking');
    setTimeout(() => {
      setState('done');
      setTimeout(() => {
        onSign();
        onClose();
      }, 1100);
    }, 700);
  };

  const onPin = async (v: string) => {
    if (!checked || busy || state !== 'form') return;
    setError(null);
    setPin(v);
    if (v.length < PIN_LENGTH) return;
    setBusy(true);
    const r = await verify(v); // қол қою коды = кіру коды
    setBusy(false);
    if (r.ok) finish();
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
          {state !== 'form' ? (
            <View style={s.center}>
              <View style={[s.bigIcon, { backgroundColor: state === 'done' ? colors.okSoft : colors.blueSoft }]}>
                <Ionicons
                  name={state === 'done' ? 'checkmark-circle' : 'shield-checkmark-outline'}
                  size={56}
                  color={state === 'done' ? colors.ok : colors.blue}
                />
              </View>
              <Text style={s.doneTitle}>
                {state === 'done' ? L('Қол қойылды', 'Подписано', 'Signed') : L('Тексерілуде…', 'Проверка…', 'Verifying…')}
              </Text>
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
  center: { alignItems: 'center', paddingVertical: 28 },
  bigIcon: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center' },
  doneTitle: { marginTop: 16, fontSize: 20, fontWeight: '800', color: colors.text },
  doneSub: { marginTop: 6, fontSize: 14, color: colors.muted, textAlign: 'center' },
});
