import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLanguage } from '@/i18n/LanguageContext';
import { LANGS } from '@/i18n/strings';
import { colors } from '@/theme/colors';

/** ҚАЗ / РУС / ENG ауыстырғышы. dark = көк фонның үстінде */
export function LangSwitch({ dark = false }: { dark?: boolean }) {
  const { lang, setLang } = useLanguage();
  return (
    <View style={[styles.wrap, { backgroundColor: dark ? 'rgba(255,255,255,0.14)' : colors.border }]}>
      {LANGS.map((l) => {
        const on = l.code === lang;
        const bg = on ? (dark ? colors.white : colors.navy) : 'transparent';
        const fg = on ? (dark ? colors.navy : colors.white) : dark ? colors.white : colors.muted;
        return (
          <Pressable
            key={l.code}
            onPress={() => setLang(l.code)}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            hitSlop={6}
            style={[styles.btn, { backgroundColor: bg }]}
          >
            <Text style={[styles.label, { color: fg }]}>{l.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', padding: 3, borderRadius: 999 },
  btn: { height: 30, minWidth: 40, paddingHorizontal: 8, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 12, fontWeight: '700' },
});
