// Кіру экраны: бірінші рет — код ойлап табу, кейін — кодпен кіру.
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LangSwitch } from '@/components/LangSwitch';
import { employee } from '@/data/mock';
import { useLanguage } from '@/i18n/LanguageContext';
import { Avatar } from '@/profile/Avatar';
import { colors } from '@/theme/colors';
import { PIN_LENGTH, isWeakPin, useAuth } from './AuthContext';
import { PinPad } from './PinPad';

export function LockScreen() {
  const { status } = useAuth();
  const insets = useSafeAreaInsets();
  if (status === 'unlocked') return null;
  return (
    <LinearGradient
      colors={['#0A3A7E', '#1565D8']}
      style={[StyleSheet.absoluteFill, s.root, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 16 }]}
    >
      {status === 'loading' ? (
        <ActivityIndicator color={colors.white} style={{ marginTop: 200 }} />
      ) : status === 'setup' ? (
        <Setup />
      ) : (
        <Unlock />
      )}
    </LinearGradient>
  );
}

function useL() {
  const { lang } = useLanguage();
  return (kk: string, ru: string, en: string) => (lang === 'ru' ? ru : lang === 'en' ? en : kk);
}

function Top({ title, sub }: { title: string; sub: string }) {
  return (
    <View style={s.top}>
      <View style={s.brandRow}>
        <View style={s.logo}>
          <Ionicons name="water" size={18} color={colors.navy} />
        </View>
        <Text style={s.brand}>KBM Live</Text>
        <View style={{ flex: 1 }} />
        <LangSwitch dark />
      </View>
      <View style={{ alignItems: 'center', marginTop: 28, gap: 10 }}>
        <Avatar size={76} ring />
        <Text style={s.title}>{title}</Text>
        <Text style={s.sub}>{sub}</Text>
      </View>
    </View>
  );
}

function Setup() {
  const L = useL();
  const { setPin } = useAuth();
  const [first, setFirst] = useState<string | null>(null);
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const onChange = (v: string) => {
    setError(null);
    setValue(v);
    if (v.length < PIN_LENGTH) return;
    if (!first) {
      if (isWeakPin(v)) {
        setError(
          L('Тым қарапайым код. Басқасын ойлап табыңыз.', 'Слишком простой код. Придумайте другой.', 'Too simple. Choose another code.'),
        );
        setTimeout(() => setValue(''), 350);
        return;
      }
      setFirst(v);
      setTimeout(() => setValue(''), 150);
    } else if (v === first) {
      setPin(v);
    } else {
      setError(L('Кодтар сәйкес келмеді. Қайтадан бастаңыз.', 'Коды не совпали. Начните заново.', 'Codes don’t match. Start again.'));
      setFirst(null);
      setTimeout(() => setValue(''), 350);
    }
  };

  return (
    <>
      <Top
        title={
          first
            ? L('Кодты қайталаңыз', 'Повторите код', 'Repeat the code')
            : L('Кіру кодын ойлап табыңыз', 'Придумайте код входа', 'Create a sign-in code')
        }
        sub={L(
          `Сәлем, ${employee.firstName}! Бұл 4 таңбалы код қосымшаға кіру және нарядтарға қол қою үшін керек.`,
          `Здравствуйте, ${employee.firstName}! Этот 4-значный код нужен для входа и подписи нарядов.`,
          `Hi ${employee.firstName}! This 4-digit code unlocks the app and signs permits.`,
        )}
      />
      <Text style={s.error}>{error ?? ' '}</Text>
      <PinPad value={value} onChange={onChange} error={!!error} dark deleteLabel={L('Өшіру', 'Стереть', 'Delete')} />
    </>
  );
}

function Unlock() {
  const L = useL();
  const { unlock, reset, blockedUntil } = useAuth();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const blocked = !!blockedUntil && now < blockedUntil;
  useEffect(() => {
    if (!blockedUntil) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [blockedUntil]);

  const onChange = async (v: string) => {
    setError(null);
    setValue(v);
    if (v.length < PIN_LENGTH) return;
    const r = await unlock(v);
    if (!r.ok) {
      setError(
        r.blockedUntil
          ? L('Тым көп қате. 30 секунд күтіңіз.', 'Слишком много ошибок. Подождите 30 секунд.', 'Too many attempts. Wait 30 seconds.')
          : L(
              `Код қате. Қалған әрекет: ${r.attemptsLeft}`,
              `Неверный код. Осталось попыток: ${r.attemptsLeft}`,
              `Wrong code. Attempts left: ${r.attemptsLeft}`,
            ),
      );
      setNow(Date.now());
      setTimeout(() => setValue(''), 350);
    }
  };

  if (confirmReset) {
    return (
      <>
        <Top
          title={L('Кодты қалпына келтіру', 'Сброс кода', 'Reset code')}
          sub={L(
            'Нақты жүйеде бұл SMS немесе корпоративтік логин арқылы өтеді. Прототипте жаңа код бірден орнатылады.',
            'В реальной системе сброс идёт через SMS или корпоративный логин. В прототипе можно сразу задать новый код.',
            'In production this goes through SMS or corporate login. In the prototype you can set a new code right away.',
          )}
        />
        <View style={s.resetBtns}>
          <Pressable onPress={reset} accessibilityRole="button" style={[s.btn, { backgroundColor: colors.white }]}>
            <Text style={[s.btnText, { color: colors.navy }]}>{L('Жаңа код орнату', 'Задать новый код', 'Set a new code')}</Text>
          </Pressable>
          <Pressable onPress={() => setConfirmReset(false)} accessibilityRole="button" style={s.btn}>
            <Text style={s.btnText}>{L('Болдырмау', 'Отмена', 'Cancel')}</Text>
          </Pressable>
        </View>
      </>
    );
  }

  return (
    <>
      <Top
        title={L(`Сәлем, ${employee.firstName}`, `Здравствуйте, ${employee.firstName}`, `Hi, ${employee.firstName}`)}
        sub={L('Кіру кодын енгізіңіз', 'Введите код входа', 'Enter your code')}
      />
      <Text style={s.error}>
        {blocked
          ? L(
              `Күтіңіз: ${Math.ceil((blockedUntil! - now) / 1000)} с`,
              `Подождите: ${Math.ceil((blockedUntil! - now) / 1000)} с`,
              `Wait: ${Math.ceil((blockedUntil! - now) / 1000)} s`,
            )
          : (error ?? ' ')}
      </Text>
      <PinPad
        value={value}
        onChange={onChange}
        error={!!error}
        disabled={blocked}
        dark
        deleteLabel={L('Өшіру', 'Стереть', 'Delete')}
        bottomLeft={
          <Pressable onPress={() => setConfirmReset(true)} accessibilityRole="button" hitSlop={8}>
            <Text style={s.forgot}>{L('Ұмыттым', 'Забыл', 'Forgot')}</Text>
          </Pressable>
        }
      />
    </>
  );
}

const s = StyleSheet.create({
  root: { zIndex: 100, paddingHorizontal: 20, justifyContent: 'space-between' },
  top: {},
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logo: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  brand: { color: colors.white, fontSize: 17, fontWeight: '800' },
  title: { color: colors.white, fontSize: 24, fontWeight: '800', textAlign: 'center' },
  sub: { color: 'rgba(255,255,255,0.85)', fontSize: 14, textAlign: 'center', lineHeight: 20, paddingHorizontal: 12, maxWidth: 380 },
  error: { color: '#FECACA', fontSize: 14, fontWeight: '600', textAlign: 'center', minHeight: 20 },
  forgot: { color: colors.white, fontSize: 14, fontWeight: '600' },
  resetBtns: { gap: 12, marginBottom: 40 },
  btn: {
    minHeight: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  btnText: { color: colors.white, fontSize: 16, fontWeight: '700' },
});
