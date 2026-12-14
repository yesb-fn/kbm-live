// Профиль: фото және баптаулар. Телефонда сақталады (AsyncStorage).
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

const PHOTO_KEY = 'kbm.photo';
const SETTINGS_KEY = 'kbm.settings';

export type Settings = { push: boolean; faceId: boolean; offline: boolean };
const DEFAULT_SETTINGS: Settings = { push: true, faceId: true, offline: false };

type Value = {
  photo: string | null;
  settings: Settings;
  pickPhoto: (source: 'library' | 'camera') => Promise<'ok' | 'denied' | 'cancel'>;
  removePhoto: () => void;
  setSetting: (key: keyof Settings, value: boolean) => void;
};

const Ctx = createContext<Value | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [photo, setPhoto] = useState<string | null>(null);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  useEffect(() => {
    AsyncStorage.multiGet([PHOTO_KEY, SETTINGS_KEY])
      .then(([[, p], [, s]]) => {
        if (p) setPhoto(p);
        if (s) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(s) });
      })
      .catch(() => {});
  }, []);

  const pickPhoto = useCallback(async (source: 'library' | 'camera') => {
    const perm =
      source === 'camera' ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return 'denied';
    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      allowsEditing: true, // шаршы етіп қию
      aspect: [1, 1],
      quality: 0.5,
      base64: Platform.OS === 'web', // вебте сілтеме уақытша, сондықтан мазмұнын сақтаймыз
    };
    const res = source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
    if (res.canceled || !res.assets?.length) return 'cancel';
    const a = res.assets[0];
    const value = Platform.OS === 'web' && a.base64 ? `data:${a.mimeType ?? 'image/jpeg'};base64,${a.base64}` : a.uri;
    setPhoto(value);
    AsyncStorage.setItem(PHOTO_KEY, value).catch(() => {});
    return 'ok';
  }, []);

  const removePhoto = useCallback(() => {
    setPhoto(null);
    AsyncStorage.removeItem(PHOTO_KEY).catch(() => {});
  }, []);

  const setSetting = useCallback((key: keyof Settings, value: boolean) => {
    setSettings((s) => {
      const next = { ...s, [key]: value };
      AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ photo, settings, pickPhoto, removePhoto, setSetting }),
    [photo, settings, pickPhoto, removePhoto, setSetting],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useProfile() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useProfile must be used inside ProfileProvider');
  return v;
}
