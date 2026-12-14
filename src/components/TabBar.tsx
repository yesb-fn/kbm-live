import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { notificationsList, type IconName } from '@/data/mock';
import { useLanguage } from '@/i18n/LanguageContext';
import type { StringKey } from '@/i18n/strings';
import { colors } from '@/theme/colors';
import { usePermits } from '@/permits/PermitsContext';

const TABS: Record<string, { icon: IconName; iconOn: IconName; label: StringKey }> = {
  index: { icon: 'home-outline', iconOn: 'home', label: 'tabHome' },
  services: { icon: 'grid-outline', iconOn: 'grid', label: 'tabServices' },
  qr: { icon: 'qr-code-outline', iconOn: 'qr-code', label: 'tabQr' },
  notifications: { icon: 'notifications-outline', iconOn: 'notifications', label: 'tabAlerts' },
  profile: { icon: 'person-outline', iconOn: 'person', label: 'tabProfile' },
};

/** A нұсқасының төменгі мәзірі: ортасында QR-пропуск батырмасы */
export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { t } = useLanguage();
  const { mine } = usePermits();
  const unread = notificationsList.filter((n) => n.unread).length + mine.length;

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {state.routes.map((route, index) => {
        const cfg = TABS[route.name];
        if (!cfg) return null;
        const focused = state.index === index;
        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };

        if (route.name === 'qr') {
          return (
            <View key={route.key} style={styles.item}>
              <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={t(cfg.label)} style={styles.qr}>
                <Ionicons name="qr-code-outline" size={26} color={colors.white} />
              </Pressable>
            </View>
          );
        }

        const color = focused ? colors.navy : colors.muted;
        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            style={styles.item}
          >
            <View>
              <Ionicons name={focused ? cfg.iconOn : cfg.icon} size={24} color={color} />
              {route.name === 'notifications' && unread > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{unread}</Text>
                </View>
              )}
            </View>
            <Text style={[styles.label, { color, fontWeight: focused ? '700' : '500' }]} numberOfLines={1}>
              {t(cfg.label)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 48, gap: 4 },
  label: { fontSize: 11 },
  qr: {
    marginTop: -34,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: colors.bg,
    shadowColor: colors.navy,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    backgroundColor: colors.red,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: colors.white, fontSize: 10, fontWeight: '700' },
});
