import { Image, View } from 'react-native';
import { LOGO_RATIO, LOGO_URI } from '@/assets/logo';

/** Қаражанбасмұнай эмблемасы ақ дөңгелектелген тақтада (көк фонда жақсы көрінеді) */
export function BrandLogo({ size = 34 }: { size?: number }) {
  const h = Math.round(size * 0.8);
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      accessibilityLabel="«Қаражанбасмұнай» АҚ"
      accessibilityRole="image"
    >
      <Image source={{ uri: LOGO_URI }} style={{ width: Math.round(h * LOGO_RATIO), height: h }} resizeMode="contain" />
    </View>
  );
}
