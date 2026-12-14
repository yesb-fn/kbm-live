// Кіру кодын өзгерту: ескі код → жаңа код → қайталау
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PIN_LENGTH, isWeakPin, useAuth } from '@/auth/AuthContext';
import { PinPad } from '@/auth/PinPad';
import { useLanguage } from '@/i18n/LanguageContext';
import { PageHeader } from '@/permits/ui';
import { colors } from '@/theme/colors';

export default function ChangePin() {
  const { lang } = useLanguage();
  const { verify, setPin } = useAuth();
  const L = (kk: string, ru: string, en: string) => (lang === 'ru' ? ru : lang === 'en' ? en : kk);
  const [step, setStep] = useState<'old' | 'new' | 'confirm' | 'done'>('old');
  const [first, setFirst] = useState('');
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fail = (msg: string, back?: 'new') => {
    setError(msg);
    if (back) setStep(back);
    setTimeout(() => setValue(''), 350);
  };

  const onChange = async (v: string) => {
    setError(null);
    setValue(v);
    if (v.length < PIN_LENGTH) return;
    if (step === 'old') {
      const r = await verify(v);
      if (r.ok) {
        setStep('new');
        setTimeout(() => setValue(''), 150);
      } else
        fail(
          L(
            `Код қате. Қалған әрекет: ${r.attemptsLeft}`,
            `Неверный код. Осталось попыток: ${r.attemptsLeft}`,
            `Wrong code. Attempts left: ${r.attemptsLeft}`,
          ),
        );
    } else if (step === 'new') {
      if (isWeakPin(v)) return fail(L('Тым қарапайым код', 'Слишком простой код', 'Too simple'));
      setFirst(v);
      setStep('confirm');
      setTimeout(() => setValue(''), 150);
    } else if (step === 'confirm') {
      if (v !== first) return fail(L('Кодтар сәйкес келмеді', 'Коды не совпали', 'Codes don’t match'), 'new');
      await setPin(v);
      setStep('done');
      setTimeout(() => router.back(), 900);
    }
  };

  const title =
    step === 'old'
      ? L('Қазіргі кодты енгізіңіз', 'Введите текущий код', 'Enter current code')
      : step === 'new'
        ? L('Жаңа код ойлап табыңыз', 'Придумайте новый код', 'Create a new code')
        : step === 'confirm'
          ? L('Жаңа кодты қайталаңыз', 'Повторите новый код', 'Repeat the new code')
          : L('Код өзгертілді', 'Код изменён', 'Code changed');

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader title={L('Кіру коды', 'Код входа', 'Sign-in code')} />
      <View style={s.body}>
        <Text style={s.title}>{title}</Text>
        <Text style={s.sub}>
          {L(
            'Осы код қосымшаға кіру және нарядтарға қол қою үшін қолданылады.',
            'Этот код используется для входа и подписи нарядов.',
            'This code unlocks the app and signs permits.',
          )}
        </Text>
        <Text style={s.error}>{error ?? ' '}</Text>
        <PinPad
          value={value}
          onChange={onChange}
          error={!!error}
          disabled={step === 'done'}
          deleteLabel={L('Өшіру', 'Стереть', 'Delete')}
        />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  body: { flex: 1, paddingHorizontal: 20, paddingTop: 32 },
  title: { fontSize: 22, fontWeight: '800', color: colors.text, textAlign: 'center' },
  sub: { fontSize: 14, color: colors.muted, textAlign: 'center', marginTop: 8, lineHeight: 20 },
  error: { color: '#B42318', fontSize: 14, fontWeight: '600', textAlign: 'center', marginTop: 12, minHeight: 20 },
});
