// Платформаның барлық модульдері. Жаңа қызмет қосу = осы тізімге бір жол қосу.
import type { Tr } from '@/i18n/strings';
import { colors } from '@/theme/colors';
import type { IconName } from './mock';

export type Service = { id: string; icon: IconName; name: Tr; badge?: 'new' | 'soon' };
export type ServiceGroup = { id: string; title: Tr; color: string; soft: string; items: Service[] };

export const serviceGroups: ServiceGroup[] = [
  {
    id: 'work',
    title: ['Жұмыс және жалақы', 'Работа и зарплата', 'Work & pay'],
    color: colors.blue,
    soft: colors.blueSoft,
    items: [
      { id: 'payslip', icon: 'document-text-outline', name: ['Есеп парағы', 'Расчётный листок', 'Payslip'] },
      { id: 'leave', icon: 'calendar-outline', name: ['Еңбек демалысы', 'Отпуск', 'Leave'] },
      { id: 'requests', icon: 'create-outline', name: ['Менің өтініштерім', 'Мои заявления', 'My requests'] },
      { id: 'schedule', icon: 'time-outline', name: ['Вахта кестесі', 'График вахты', 'Shift schedule'], badge: 'new' },
      { id: 'personal', icon: 'id-card-outline', name: ['Жеке карточка', 'Личная карточка', 'Personal file'] },
      { id: 'awards', icon: 'trophy-outline', name: ['Марапат және бонус', 'Награды и бонусы', 'Awards & bonus'] },
    ],
  },
  {
    id: 'safety',
    title: ['Қауіпсіздік және денсаулық', 'Безопасность и здоровье', 'Safety & health'],
    color: colors.warn,
    soft: colors.warnSoft,
    items: [
      { id: 'safety-rules', icon: 'shield-checkmark-outline', name: ['ТБ ережелері', 'Правила ТБ', 'Safety rules'] },
      { id: 'safety-test', icon: 'clipboard-outline', name: ['Жылдық ТБ тесті', 'Ежегодный тест ТБ', 'Annual safety test'] },
      { id: 'hazard', icon: 'warning-outline', name: ['Қауіп туралы хабарлау', 'Сообщить об опасности', 'Report a hazard'], badge: 'new' },
      { id: 'sos', icon: 'call-outline', name: ['SOS байланыс', 'SOS-связь', 'SOS contacts'], badge: 'new' },
      { id: 'medical', icon: 'medkit-outline', name: ['Медосмотр', 'Медосмотр', 'Medical check'] },
      { id: 'certificates', icon: 'ribbon-outline', name: ['Менің куәліктерім', 'Мои удостоверения', 'My certificates'], badge: 'new' },
      { id: 'permit', icon: 'construct-outline', name: ['Наряд-рұқсат', 'Наряд-допуск', 'Work permit'], badge: 'new' },
    ],
  },
  {
    id: 'camp',
    title: ['Вахта және тұрмыс', 'Вахта и быт', 'Shift life'],
    color: colors.ok,
    soft: colors.okSoft,
    items: [
      { id: 'bus', icon: 'bus-outline', name: ['Вахта автобусы', 'Вахтовый автобус', 'Shift bus'], badge: 'new' },
      { id: 'qr', icon: 'qr-code-outline', name: ['QR-пропуск', 'QR-пропуск', 'QR pass'], badge: 'new' },
      { id: 'canteen', icon: 'restaurant-outline', name: ['Асхана мәзірі', 'Меню столовой', 'Canteen menu'], badge: 'new' },
      { id: 'housing', icon: 'bed-outline', name: ['Вахталық кент', 'Вахтовый посёлок', 'Camp housing'], badge: 'new' },
      { id: 'weather', icon: 'partly-sunny-outline', name: ['Кен орны ауа райы', 'Погода на м/р', 'Field weather'] },
    ],
  },
  {
    id: 'growth',
    title: ['Даму және қоғам', 'Развитие и общение', 'Growth & community'],
    color: colors.violet,
    soft: colors.violetSoft,
    items: [
      { id: 'training', icon: 'school-outline', name: ['Оқу және курстар', 'Обучение и курсы', 'Training'] },
      { id: 'news', icon: 'megaphone-outline', name: ['Жаңалықтар', 'Новости', 'News'] },
      { id: 'social', icon: 'heart-outline', name: ['Әлеуметтік қолдау', 'Соцподдержка', 'Social support'] },
      { id: 'surveys', icon: 'bar-chart-outline', name: ['Сауалнамалар', 'Опросы', 'Surveys'], badge: 'new' },
      { id: 'directory', icon: 'people-outline', name: ['Анықтамалық', 'Справочник', 'Directory'], badge: 'new' },
      { id: 'assistant', icon: 'sparkles-outline', name: ['KBM AI көмекші', 'KBM AI ассистент', 'KBM AI assistant'], badge: 'new' },
      { id: 'support', icon: 'chatbubbles-outline', name: ['Сұрақ және қолдау', 'Вопросы и поддержка', 'Help & support'] },
    ],
  },
];

export function findService(id: string): { service: Service; group: ServiceGroup } | undefined {
  for (const group of serviceGroups) {
    const service = group.items.find((s) => s.id === id);
    if (service) return { service, group };
  }
  return undefined;
}
