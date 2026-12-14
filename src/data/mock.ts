// УАҚЫТША ДЕРЕКТЕР. Кейін бұлардың бәрі серверден (API) келеді.
import type { Ionicons } from '@expo/vector-icons';
import type { Tr } from '@/i18n/strings';

export type IconName = keyof typeof Ionicons.glyphMap;

export const employee = {
  firstName: 'Азамат',
  fullName: 'Сүйеуов Азамат Алпысбайұлы',
  initials: 'АС',
  employeeNo: '000123',
  position: ['Мұнай өндіру шебері', 'Мастер по добыче нефти', 'Oil production foreman'] as Tr,
  workplace: ['Қаражанбас кен орны', 'Месторождение Каражанбас', 'Karazhanbas field'] as Tr,
};

export const fieldWeather = {
  place: ['Қаражанбас', 'Каражанбас', 'Karazhanbas'] as Tr,
  tempC: -2,
  windMs: 9,
};

export const nextShift = {
  start: '08:00',
  end: '20:00',
  rotationDays: 14,
  place: ['3-цех, Қаражанбас кен орны', 'Цех №3, м/р Каражанбас', 'Shop 3, Karazhanbas field'] as Tr,
  busTime: '06:15',
  busRoute: 4,
};

export type QuickAction = { id: string; icon: IconName; title: Tr; sub: Tr };

export const quickActions: QuickAction[] = [
  {
    id: 'payslip',
    icon: 'document-text-outline',
    title: ['Есеп парағы', 'Расчётный листок', 'Payslip'],
    sub: ['Қараша дайын', 'Ноябрь готов', 'November ready'],
  },
  {
    id: 'leave',
    icon: 'calendar-outline',
    title: ['Демалыс', 'Отпуск', 'Leave'],
    sub: ['Қалдық: 18 күн', 'Остаток: 18 дн.', '18 days left'],
  },
  {
    id: 'requests',
    icon: 'create-outline',
    title: ['Өтініш беру', 'Заявление', 'New request'],
    sub: ['2 қаралуда', '2 на рассмотрении', '2 in review'],
  },
  {
    id: 'permit',
    icon: 'document-lock-outline',
    title: ['Наряд-рұқсат', 'Наряд-допуск', 'Work permits'],
    sub: ['Менің нарядтарым', 'Мои наряды', 'My permits'],
  },
];

export type AttentionItem = { id: string; serviceId: string; tone: 'warn' | 'info'; title: Tr; sub: Tr };

export const attention: AttentionItem[] = [
  {
    id: 'a1',
    serviceId: 'safety-test',
    tone: 'warn',
    title: ['Жылдық ТБ тесті', 'Ежегодный тест ТБ', 'Annual safety test'],
    sub: ['20 желтоқсанға дейін тапсыру керек', 'Сдать до 20 декабря', 'Due by 20 December'],
  },
  {
    id: 'a2',
    serviceId: 'medical',
    tone: 'info',
    title: ['Медициналық тексеру', 'Медосмотр', 'Medical check'],
    sub: ['12 күн қалды · жазылу ашық', 'Осталось 12 дней · запись открыта', '12 days left · booking open'],
  },
];

export type NotificationItem = { id: string; icon: IconName; title: Tr; time: Tr; unread: boolean; serviceId: string };

export const notificationsList: NotificationItem[] = [
  {
    id: 'n1',
    serviceId: 'leave',
    icon: 'checkmark-circle-outline',
    title: ['Демалыс өтінішіңіз мақұлданды', 'Ваше заявление на отпуск одобрено', 'Your leave request was approved'],
    time: ['10 минут бұрын', '10 минут назад', '10 min ago'],
    unread: true,
  },
  {
    id: 'n2',
    serviceId: 'payslip',
    icon: 'document-text-outline',
    title: ['Қараша айының есеп парағы дайын', 'Расчётный листок за ноябрь готов', 'November payslip is ready'],
    time: ['Бүгін, 09:12', 'Сегодня, 09:12', 'Today, 09:12'],
    unread: true,
  },
  {
    id: 'n3',
    serviceId: 'news',
    icon: 'megaphone-outline',
    title: ['Өндірістік қауіпсіздік апталығы басталды', 'Началась неделя промышленной безопасности', 'Industrial safety week has started'],
    time: ['21.11', '21.11', '21 Nov'],
    unread: true,
  },
];
