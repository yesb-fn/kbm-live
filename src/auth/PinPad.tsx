// PIN енгізу: нүктелер + сандық пернетақта. Қате болса — нүктелер қызарып, дірілдейді.
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme/colors';
import { PIN_LENGTH } from './AuthContext';

type Props = {
  value: string;
  onChange: (v: string) => void;
  error?: boolean;
  disabled?: boolean;
  dark?: boolean;
  bottomLeft?: ReactNode;
  deleteLabel: string;
};

export function PinPad({ value, onChange, error, disabled, dark, bottomLeft, deleteLabel }: Props) {
  const [shake] = useState(() => new Animated.Value(0));
  const fg = dark ? colors.white : colors.text;

  useEffect(() => {
    if (!error) return;
    Animated.sequence([10, -10, 8, -8, 0].map((x) => Animated.timing(shake, { toValue: x, duration: 50, useNativeDriver: true }))).start();
  }, [error, shake]);

  const press = (k: string) => {
    if (disabled) return;
    if (k === '<') onChange(value.slice(0, -1));
    else if (value.length < PIN_LENGTH) onChange(value + k);
  };

  const dotOn = error ? '#F87171' : dark ? colors.white : colors.navy;
  const dotOff = dark ? 'rgba(255,255,255,0.45)' : colors.muted;

  return (
    <View style={{ opacity: disabled ? 0.45 : 1 }}>
      <Animated.View style={[s.dots, { transform: [{ translateX: shake }] }]} accessibilityLabel={`${value.length} / ${PIN_LENGTH}`}>
        {Array.from({ length: PIN_LENGTH }).map((_, i) => (
          <View
            key={i}
            style={[s.dot, { borderColor: i < value.length ? dotOn : dotOff }, i < value.length && { backgroundColor: dotOn }]}
          />
        ))}
      </Animated.View>
      <View style={s.pad}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'L', '0', '<'].map((k) =>
          k === 'L' ? (
            <View key={k} style={s.key}>
              {bottomLeft}
            </View>
          ) : (
            <Pressable
              key={k}
              onPress={() => press(k)}
              accessibilityRole="button"
              accessibilityLabel={k === '<' ? deleteLabel : k}
              style={({ pressed }) => [
                s.key,
                pressed && k !== '<' && { backgroundColor: dark ? 'rgba(255,255,255,0.12)' : colors.blueSoft },
              ]}
            >
              {k === '<' ? <Ionicons name="backspace-outline" size={26} color={fg} /> : <Text style={[s.keyText, { color: fg }]}>{k}</Text>}
            </Pressable>
          ),
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 18, marginVertical: 18 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2 },
  pad: { flexDirection: 'row', flexWrap: 'wrap', width: 288, alignSelf: 'center' },
  key: { width: 96, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  keyText: { fontSize: 30, fontWeight: '500' },
});
