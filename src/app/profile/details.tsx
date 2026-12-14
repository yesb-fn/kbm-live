// Жеке карточка: фото және қызметкер деректері (кейін HR жүйесінен келеді)
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { employee } from '@/data/mock';
import { useLanguage } from '@/i18n/LanguageContext';
import { PageHeader } from '@/permits/ui';
import { Avatar } from '@/profile/Avatar';
import { PhotoSheet } from '@/profile/PhotoSheet';
import { colors, radius } from '@/theme/colors';

export default function ProfileDetails() {
  const { lang, pick } = useLanguage();
  const [sheet, setSheet] = useState(false);
  const L = (kk: string, ru: string, en: string) => (lang === 'ru' ? ru : lang === 'en' ? en : kk);

  const groups: { title: string; rows: [string, string][] }[] = [
    {
      title: L('Жұмыс', 'Работа', 'Work'),
      rows: [
        [L('Табель нөмірі', 'Табельный номер', 'Employee No.'), employee.employeeNo],
        [L('Лауазымы', 'Должность', 'Position'), pick(employee.position)],
        [L('Бөлімше', 'Подразделение', 'Unit'), L('3-цех, мұнай өндіру', 'Цех №3, добыча нефти', 'Shop 3, oil production')],
        [L('Жұмыс орны', 'Место работы', 'Workplace'), pick(employee.workplace)],
        [L('Вахта кестесі', 'График вахты', 'Rotation'), L('14 күн / 14 күн', '14 дней / 14 дней', '14 days / 14 days')],
        [L('Компаниядағы өтілі', 'Стаж в компании', 'Years in company'), L('8 жыл 3 ай', '8 лет 3 мес.', '8 yrs 3 mo')],
      ],
    },
    {
      title: L('Байланыс', 'Контакты', 'Contacts'),
      rows: [
        [L('Телефон', 'Телефон', 'Phone'), '+7 701 ••• •• 12'],
        ['Email', 'a.suieuov@kbm.kz'],
        [L('Тікелей басшы', 'Руководитель', 'Manager'), 'Қасымов Ерлан'],
      ],
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader title={L('Жеке карточка', 'Личная карточка', 'Personal file')} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 16 }}>
        <View style={[s.card, { alignItems: 'center', paddingVertical: 24 }]}>
          <Pressable
            onPress={() => setSheet(true)}
            accessibilityRole="button"
            accessibilityLabel={L('Фотоны өзгерту', 'Изменить фото', 'Change photo')}
          >
            <Avatar size={112} />
          </Pressable>
          <Text style={s.name}>{employee.fullName}</Text>
          <Pressable onPress={() => setSheet(true)} accessibilityRole="button" style={s.change}>
            <Text style={s.changeText}>{L('Фотоны өзгерту', 'Изменить фото', 'Change photo')}</Text>
          </Pressable>
        </View>

        {groups.map((g) => (
          <View key={g.title}>
            <Text style={s.groupTitle}>{g.title}</Text>
            <View style={[s.card, { paddingHorizontal: 16 }]}>
              {g.rows.map(([k, v], i) => (
                <View key={k} style={[s.row, i < g.rows.length - 1 && s.divider]}>
                  <Text style={s.k}>{k}</Text>
                  <Text style={s.v}>{v}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}
        <Text style={s.note}>
          {L(
            'Деректер кадр жүйесінен алынады. Қате болса, «Өтініш беру» арқылы түзетуді сұраңыз.',
            'Данные берутся из кадровой системы. Если есть ошибка, подайте заявление на исправление.',
            'Data comes from the HR system. If something is wrong, file a correction request.',
          )}
        </Text>
      </ScrollView>
      {sheet ? <PhotoSheet onClose={() => setSheet(false)} /> : null}
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.lg },
  name: { marginTop: 14, fontSize: 18, fontWeight: '800', color: colors.text, textAlign: 'center', paddingHorizontal: 16 },
  change: { marginTop: 6, minHeight: 40, justifyContent: 'center', paddingHorizontal: 12 },
  changeText: { color: colors.blue, fontSize: 15, fontWeight: '600' },
  groupTitle: { marginLeft: 4, marginBottom: 8, fontSize: 15, fontWeight: '700', color: colors.muted },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 13 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  k: { fontSize: 14, color: colors.muted },
  v: { fontSize: 14, fontWeight: '600', color: colors.text, flexShrink: 1, textAlign: 'right' },
  note: { fontSize: 12, color: colors.muted, lineHeight: 17, paddingHorizontal: 4 },
});
