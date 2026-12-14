// Хабарламалар: «көрілді» (белгіше санағы) және «оқылды» (көк нүкте) күйлері.
// Хабарламалар бетін ашқанда белгіше нөлденеді, ал нақты хабарламаны басқанда ол оқылды болады.
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { notificationsList, type IconName } from '@/data/mock';
import { workTypeById } from '@/data/permits';
import type { Tr } from '@/i18n/strings';
import { usePermits } from '@/permits/PermitsContext';

export type FeedItem = {
  id: string;
  icon: IconName;
  title: Tr;
  sub: Tr | string;
  href: string;
  urgent: boolean;
  read: boolean;
  seen: boolean;
};

type Value = {
  feed: FeedItem[];
  badge: number; // әлі көрілмегендер
  unread: number; // әлі оқылмағандар
  markRead: (id: string) => void;
  markAllRead: () => void;
  markAllSeen: () => void;
};

const Ctx = createContext<Value | null>(null);
export const signAlertId = (permitId: string) => `sign:${permitId}`;

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { mine } = usePermits();
  const [read, setRead] = useState<Set<string>>(() => new Set(notificationsList.filter((n) => !n.unread).map((n) => n.id)));
  const [seen, setSeen] = useState<Set<string>>(() => new Set());

  const feed = useMemo<FeedItem[]>(() => {
    const alerts: FeedItem[] = mine.map((p) => {
      const id = signAlertId(p.id);
      return {
        id,
        icon: 'create-outline',
        title: ['Нарядқа қолыңыз керек', 'Нужна подпись на наряде', 'Permit needs your signature'],
        sub: workTypeById(p.workType).name.map((n) => `${p.id} · ${n}`) as Tr,
        href: `/permits/${p.id}`,
        urgent: true,
        read: read.has(id),
        seen: seen.has(id) || read.has(id),
      };
    });
    const regular: FeedItem[] = notificationsList.map((n) => ({
      id: n.id,
      icon: n.icon,
      title: n.title,
      sub: n.time,
      href: n.serviceId === 'permit' ? '/permits' : `/service/${n.serviceId}`,
      urgent: false,
      read: read.has(n.id),
      seen: seen.has(n.id) || read.has(n.id),
    }));
    return [...alerts, ...regular];
  }, [mine, read, seen]);

  const markRead = useCallback((id: string) => {
    setRead((r) => (r.has(id) ? r : new Set(r).add(id)));
  }, []);
  const markAllRead = useCallback(() => {
    setRead((r) => new Set([...r, ...feed.map((f) => f.id)]));
  }, [feed]);
  const markAllSeen = useCallback(() => {
    setSeen((s) => (feed.every((f) => s.has(f.id)) ? s : new Set([...s, ...feed.map((f) => f.id)])));
  }, [feed]);

  const value = useMemo<Value>(
    () => ({
      feed,
      badge: feed.filter((f) => !f.seen).length,
      unread: feed.filter((f) => !f.read).length,
      markRead,
      markAllRead,
      markAllSeen,
    }),
    [feed, markRead, markAllRead, markAllSeen],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useNotifications() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useNotifications must be used inside NotificationsProvider');
  return v;
}
