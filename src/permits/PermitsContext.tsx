// Нарядтардың күйі. Кейін бұл сервермен (API) және push-хабарламалармен алмастырылады.
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { initialPermits, needsMySignature, ME, type Permit } from '@/data/permits';

type Value = {
  permits: Permit[];
  mine: Permit[]; // менің қолым керек
  get: (id: string) => Permit | undefined;
  sign: (id: string, via?: 'egov' | 'egovBusiness') => void;
  reject: (id: string, comment: string) => void;
  create: (p: Omit<Permit, 'id' | 'createdAt' | 'status'>) => string;
  setPhoto: (id: string, key: 'before' | 'during' | 'after') => void;
  close: (id: string) => void;
};

const Ctx = createContext<Value | null>(null);

export function PermitsProvider({ children }: { children: ReactNode }) {
  const [permits, setPermits] = useState<Permit[]>(initialPermits);

  const update = useCallback((id: string, fn: (p: Permit) => Permit) => {
    setPermits((list) => list.map((p) => (p.id === id ? fn(p) : p)));
  }, []);

  const sign = useCallback(
    (id: string, via: 'egov' | 'egovBusiness' = 'egov') =>
      update(id, (p) => {
        const now = new Date().toISOString();
        let signedMine = false;
        const steps = p.steps.map((s) => {
          if (!signedMine && !s.signedAt && s.personId === ME) {
            signedMine = true;
            return { ...s, signedAt: now, signedVia: via };
          }
          return s;
        });
        // Демо: менен кейінгі қатысушылар бірден қол қойғандай етпейміз — кезек оларға өтеді
        const allSigned = steps.every((s) => s.signedAt);
        return { ...p, steps, status: allSigned ? 'approved' : 'pending' };
      }),
    [update],
  );

  const reject = useCallback(
    (id: string, comment: string) =>
      update(id, (p) => ({
        ...p,
        status: 'rejected',
        steps: p.steps.map((s) => (!s.signedAt && s.personId === ME ? { ...s, rejected: true, comment } : s)),
      })),
    [update],
  );

  const create = useCallback((draft: Omit<Permit, 'id' | 'createdAt' | 'status'>) => {
    const prefix = draft.kind;
    const num = String(143 + Math.floor(Math.random() * 800)).padStart(4, '0');
    const id = `${prefix}-2026-${num}`;
    const now = new Date().toISOString();
    // Жасаушы — жұмысқа жіберуші (мен). Наряд беруші бірінші қол қояды.
    setPermits((list) => [{ ...draft, id, createdAt: now, status: 'pending' }, ...list]);
    return id;
  }, []);

  const setPhoto = useCallback(
    (id: string, key: 'before' | 'during' | 'after') => update(id, (p) => ({ ...p, photos: { ...p.photos, [key]: true } })),
    [update],
  );
  const close = useCallback((id: string) => update(id, (p) => ({ ...p, status: 'closed' })), [update]);

  const value = useMemo<Value>(
    () => ({
      permits,
      mine: permits.filter(needsMySignature),
      get: (id) => permits.find((p) => p.id === id),
      sign,
      reject,
      create,
      setPhoto,
      close,
    }),
    [permits, sign, reject, create, setPhoto, close],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePermits() {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePermits must be used inside PermitsProvider');
  return v;
}
