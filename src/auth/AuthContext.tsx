// Кіру коды (PIN): қосымшаны ашу және құжатқа қол қою үшін бір код.
// Кодтың өзі сақталмайды — тек оның хэші (SHA-256 + тұз). Телефонда SecureStore, вебте AsyncStorage.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';

const KEY_HASH = 'kbm_pin_hash';
const KEY_SALT = 'kbm_pin_salt';
export const PIN_LENGTH = 4;
const MAX_ATTEMPTS = 5;
const COOLDOWN_MS = 30_000;
const AUTO_LOCK_MS = 60_000; // фонда 1 минуттан артық болса — қайта код сұрайды

const store = {
  get: (k: string) => (Platform.OS === 'web' ? AsyncStorage.getItem(k) : SecureStore.getItemAsync(k)),
  set: (k: string, v: string) => (Platform.OS === 'web' ? AsyncStorage.setItem(k, v) : SecureStore.setItemAsync(k, v)),
  del: (k: string) => (Platform.OS === 'web' ? AsyncStorage.removeItem(k) : SecureStore.deleteItemAsync(k)),
};

async function hash(pin: string, salt: string) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${pin}`);
}

/** Тым қарапайым кодтар: 1111, 1234, 4321 */
export function isWeakPin(pin: string) {
  if (/^(\d)\1+$/.test(pin)) return true;
  const d = pin.split('').map(Number);
  const up = d.every((x, i) => i === 0 || x === d[i - 1] + 1);
  const down = d.every((x, i) => i === 0 || x === d[i - 1] - 1);
  return up || down;
}

export type AuthStatus = 'loading' | 'setup' | 'locked' | 'unlocked';
export type VerifyResult = { ok: true } | { ok: false; attemptsLeft: number; blockedUntil?: number };

type Value = {
  status: AuthStatus;
  blockedUntil: number | null;
  verify: (pin: string) => Promise<VerifyResult>;
  unlock: (pin: string) => Promise<VerifyResult>;
  setPin: (pin: string) => Promise<void>;
  lock: () => void;
  reset: () => Promise<void>;
  autoLock: boolean;
  setAutoLock: (v: boolean) => void;
};

const Ctx = createContext<Value | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [blockedUntil, setBlockedUntil] = useState<number | null>(null);
  const [autoLock, setAutoLock] = useState(true);
  const attempts = useRef(0);
  const backgroundAt = useRef<number | null>(null);

  useEffect(() => {
    store
      .get(KEY_HASH)
      .then((h) => setStatus(h ? 'locked' : 'setup'))
      .catch(() => setStatus('setup'));
  }, []);

  // Қосымша фонда ұзақ тұрса — құлыптаймыз
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background' || state === 'inactive') backgroundAt.current = Date.now();
      if (state === 'active' && backgroundAt.current) {
        const away = Date.now() - backgroundAt.current;
        backgroundAt.current = null;
        if (autoLock && away > AUTO_LOCK_MS) setStatus((s) => (s === 'unlocked' ? 'locked' : s));
      }
    });
    return () => sub.remove();
  }, [autoLock]);

  const verify = useCallback(
    async (pin: string): Promise<VerifyResult> => {
      if (blockedUntil && Date.now() < blockedUntil) return { ok: false, attemptsLeft: 0, blockedUntil };
      const [h, salt] = await Promise.all([store.get(KEY_HASH), store.get(KEY_SALT)]);
      if (h && salt && (await hash(pin, salt)) === h) {
        attempts.current = 0;
        setBlockedUntil(null);
        return { ok: true };
      }
      attempts.current += 1;
      const left = MAX_ATTEMPTS - attempts.current;
      if (left <= 0) {
        attempts.current = 0;
        const until = Date.now() + COOLDOWN_MS;
        setBlockedUntil(until);
        return { ok: false, attemptsLeft: 0, blockedUntil: until };
      }
      return { ok: false, attemptsLeft: left };
    },
    [blockedUntil],
  );

  const unlock = useCallback(
    async (pin: string) => {
      const r = await verify(pin);
      if (r.ok) setStatus('unlocked');
      return r;
    },
    [verify],
  );

  const setPin = useCallback(async (pin: string) => {
    const salt = Crypto.randomUUID();
    await store.set(KEY_SALT, salt);
    await store.set(KEY_HASH, await hash(pin, salt));
    attempts.current = 0;
    setBlockedUntil(null);
    setStatus('unlocked');
  }, []);

  const lock = useCallback(() => setStatus((s) => (s === 'unlocked' ? 'locked' : s)), []);

  // Прототипте: кодты ұмытса — жаңасын орнатады. Нақты жүйеде бұл SMS немесе корпоративтік логин арқылы өтеді.
  const reset = useCallback(async () => {
    await Promise.all([store.del(KEY_HASH), store.del(KEY_SALT)]);
    attempts.current = 0;
    setBlockedUntil(null);
    setStatus('setup');
  }, []);

  const value = useMemo<Value>(
    () => ({ status, blockedUntil, verify, unlock, setPin, lock, reset, autoLock, setAutoLock }),
    [status, blockedUntil, verify, unlock, setPin, lock, reset, autoLock],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside AuthProvider');
  return v;
}
