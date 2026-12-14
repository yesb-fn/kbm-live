// Қызметтер — барлық модульдер топтарға бөлінген
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { LangSwitch } from '@/components/LangSwitch';
import { ScreenHeader } from '@/components/ScreenHeader';
import { serviceGroups } from '@/data/services';
import { useLanguage } from '@/i18n/LanguageContext';
import { colors, radius } from '@/theme/colors';

export default function ServicesScreen() {
  const { t, pick } = useLanguage();
  const [query, setQuery] = useState('');

  const groups = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    if (!q) return serviceGroups;
    // Іздеу барлық үш тілде жұмыс істейді
    return serviceGroups
      .map((g) => ({ ...g, items: g.items.filter((s) => s.name.some((n) => n.toLocaleLowerCase().includes(q))) }))
      .filter((g) => g.items.length > 0);
  }, [query]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title={t('servicesTitle')} subtitle={t('servicesSub')} right={<LangSwitch />} />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        <View style={styles.search}>
          <Ionicons name="search" size={20} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('searchServices')}
            placeholderTextColor={colors.muted}
            accessibilityLabel={t('searchServices')}
            style={styles.input}
            returnKeyType="search"
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} accessibilityRole="button" hitSlop={10}>
              <Ionicons name="close-circle" size={20} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>

        {groups.length === 0 && <Text style={styles.empty}>{t('nothingFound')}</Text>}

        {groups.map((g) => (
          <View key={g.id} style={styles.group}>
            <View style={styles.groupHead}>
              <View style={[styles.groupDot, { backgroundColor: g.color }]} />
              <Text style={styles.groupTitle} accessibilityRole="header">
                {pick(g.title)}
              </Text>
            </View>
            <View style={styles.grid}>
              {g.items.map((s) => (
                <Pressable
                  key={s.id}
                  onPress={() => router.push(s.id === 'permit' ? '/permits' : `/service/${s.id}`)}
                  accessibilityRole="button"
                  style={styles.item}
                >
                  <View style={[styles.icon, { backgroundColor: g.soft, opacity: s.badge === 'soon' ? 0.55 : 1 }]}>
                    <Ionicons name={s.icon} size={24} color={g.color} />
                  </View>
                  <Text style={styles.itemText} numberOfLines={2}>
                    {pick(s.name)}
                  </Text>
                  {s.badge && (
                    <View style={[styles.badge, { backgroundColor: s.badge === 'soon' ? colors.muted : colors.warn }]}>
                      <Text style={styles.badgeText}>{t(s.badge === 'soon' ? 'badgeSoon' : 'badgeNew')}</Text>
                    </View>
                  )}
                </Pressable>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  search: {
    marginHorizontal: 16,
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: { flex: 1, fontSize: 15, color: colors.text, paddingVertical: 0 },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 32, fontSize: 15 },
  group: {
    marginHorizontal: 16,
    marginTop: 14,
    paddingTop: 14,
    paddingHorizontal: 8,
    paddingBottom: 6,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
  },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 6, paddingBottom: 10 },
  groupDot: { width: 8, height: 8, borderRadius: 4 },
  groupTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  item: { width: '25%', alignItems: 'center', paddingTop: 8, paddingBottom: 10, paddingHorizontal: 2, gap: 6 },
  icon: { width: 50, height: 50, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  itemText: { fontSize: 11.5, fontWeight: '500', color: colors.text, textAlign: 'center', lineHeight: 14 },
  badge: { position: 'absolute', top: 2, right: 2, paddingHorizontal: 5, paddingVertical: 1, borderRadius: 6 },
  badgeText: { color: colors.white, fontSize: 9, fontWeight: '700' },
});
