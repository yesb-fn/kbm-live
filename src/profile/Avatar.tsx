import { Image, StyleSheet, Text, View } from 'react-native';
import { employee } from '@/data/mock';
import { colors } from '@/theme/colors';
import { useProfile } from './ProfileContext';

/** Қызметкердің фотосы, фото жоқ болса — аты-жөнінің бас әріптері */
export function Avatar({ size = 64, ring = false }: { size?: number; ring?: boolean }) {
  const { photo } = useProfile();
  const style = [{ width: size, height: size, borderRadius: size / 2 }, ring && styles.ring];
  if (photo) return <Image source={{ uri: photo }} style={style} accessibilityLabel={employee.fullName} />;
  return (
    <View style={[styles.fallback, ...style]} accessibilityLabel={employee.fullName}>
      <Text style={[styles.text, { fontSize: size * 0.36 }]}>{employee.initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: { backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
  text: { color: colors.white, fontWeight: '700' },
  ring: { borderWidth: 3, borderColor: colors.white },
});
