// Фото таңдау: галерея / камера / өшіру
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useLanguage } from '@/i18n/LanguageContext';
import { colors, radius } from '@/theme/colors';
import { Avatar } from './Avatar';
import { useProfile } from './ProfileContext';

export function PhotoSheet({ onClose }: { onClose: () => void }) {
  const { lang } = useLanguage();
  const { photo, pickPhoto, removePhoto } = useProfile();
  const [msg, setMsg] = useState<string | null>(null);
  const L = (kk: string, ru: string, en: string) => (lang === 'ru' ? ru : lang === 'en' ? en : kk);

  const choose = async (src: 'library' | 'camera') => {
    try {
      const r = await pickPhoto(src);
      if (r === 'ok') onClose();
      else if (r === 'denied')
        setMsg(
          L(
            'Рұқсат берілмеді. Телефон баптауларынан рұқсат беріңіз.',
            'Нет доступа. Разрешите его в настройках телефона.',
            'Access denied. Allow it in phone settings.',
          ),
        );
    } catch {
      setMsg(L('Бұл құрылғыда қолжетімсіз', 'Недоступно на этом устройстве', 'Not available on this device'));
    }
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose} accessibilityLabel={L('Жабу', 'Закрыть', 'Close')}>
        <Pressable style={s.sheet} onPress={() => {}}>
          <View style={s.grab} />
          <View style={{ alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <Avatar size={96} />
            <Text style={s.title}>{L('Профиль фотосы', 'Фото профиля', 'Profile photo')}</Text>
            <Text style={s.sub}>
              {L(
                'Фото әріптестерге, наряд пен QR-пропускта көрінеді.',
                'Фото видят коллеги, оно отображается в нарядах и QR-пропуске.',
                'Colleagues see it in permits and on your QR pass.',
              )}
            </Text>
          </View>
          <Item
            icon="images-outline"
            label={L('Галереядан таңдау', 'Выбрать из галереи', 'Choose from library')}
            onPress={() => choose('library')}
          />
          <Item icon="camera-outline" label={L('Камерамен түсіру', 'Сделать фото', 'Take a photo')} onPress={() => choose('camera')} />
          {photo ? (
            <Item
              icon="trash-outline"
              label={L('Фотоны өшіру', 'Удалить фото', 'Remove photo')}
              danger
              onPress={() => {
                removePhoto();
                onClose();
              }}
            />
          ) : null}
          {msg ? <Text style={s.msg}>{msg}</Text> : null}
          <Pressable onPress={onClose} accessibilityRole="button" style={s.cancel}>
            <Text style={s.cancelText}>{L('Болдырмау', 'Отмена', 'Cancel')}</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function Item({
  icon,
  label,
  onPress,
  danger,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={s.item}>
      <View style={[s.itemIcon, danger && { backgroundColor: '#FDECEC' }]}>
        <Ionicons name={icon} size={22} color={danger ? '#B42318' : colors.blue} />
      </View>
      <Text style={[s.itemText, danger && { color: '#B42318' }]}>{label}</Text>
    </Pressable>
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
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  grab: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: colors.border, marginBottom: 14 },
  title: { fontSize: 18, fontWeight: '800', color: colors.text },
  sub: { fontSize: 13, color: colors.muted, textAlign: 'center', paddingHorizontal: 16 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 },
  itemIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: colors.blueSoft, alignItems: 'center', justifyContent: 'center' },
  itemText: { fontSize: 16, fontWeight: '600', color: colors.text },
  msg: { fontSize: 13, color: colors.warn, marginTop: 6 },
  cancel: { alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, marginTop: 6 },
  cancelText: { fontSize: 15, fontWeight: '600', color: colors.muted },
});
