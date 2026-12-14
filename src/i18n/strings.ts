// Барлық мәтін осы жерде. Жаңа тіл қосу үшін әр жолға тағы бір мән қосыңыз.
// Реті: [қазақша, орысша, ағылшынша]

export type Lang = 'kk' | 'ru' | 'en';
export const LANGS: { code: Lang; label: string }[] = [
  { code: 'kk', label: 'ҚАЗ' },
  { code: 'ru', label: 'РУС' },
  { code: 'en', label: 'ENG' },
];

export type Tr = [kk: string, ru: string, en: string];

export const strings = {
  // Төменгі мәзір
  tabHome: ['Басты', 'Главная', 'Home'],
  tabServices: ['Қызметтер', 'Сервисы', 'Services'],
  tabQr: ['QR-пропуск', 'QR-пропуск', 'QR pass'],
  tabAlerts: ['Хабарлама', 'Уведомл.', 'Alerts'],
  tabProfile: ['Профиль', 'Профиль', 'Profile'],

  // Басты бет
  greetMorning: ['Қайырлы таң', 'Доброе утро', 'Good morning'],
  greetDay: ['Қайырлы күн', 'Добрый день', 'Good afternoon'],
  greetEvening: ['Қайырлы кеш', 'Добрый вечер', 'Good evening'],
  weatherWind: ['жел', 'ветер', 'wind'],
  windUnit: ['м/с', 'м/с', 'm/s'],
  nextShift: ['Келесі ауысым', 'Следующая смена', 'Next shift'],
  tomorrow: ['Ертең', 'Завтра', 'Tomorrow'],
  rotationDays: ['күндік вахта', 'дней вахта', '-day rotation'],
  shiftBus: ['Вахта автобусы', 'Вахтовый автобус', 'Shift bus'],
  route: ['бағыт', 'маршрут', 'route'],
  pickupPoint: ['отырғызу орны', 'место посадки', 'pickup point'],
  onMap: ['Картада', 'На карте', 'Map'],
  quickActions: ['Жылдам әрекеттер', 'Быстрые действия', 'Quick actions'],
  attention: ['Назар аударыңыз', 'Обратите внимание', 'Needs attention'],
  notifications: ['Хабарламалар', 'Уведомления', 'Notifications'],

  // Қызметтер
  servicesTitle: ['Қызметтер', 'Сервисы', 'Services'],
  servicesSub: ['Барлық қызметтер бір жерде', 'Все сервисы в одном месте', 'Everything in one place'],
  searchServices: ['Қызметті іздеу', 'Поиск сервиса', 'Search services'],
  nothingFound: ['Ештеңе табылмады', 'Ничего не найдено', 'Nothing found'],
  badgeNew: ['ЖАҢА', 'НОВОЕ', 'NEW'],
  badgeSoon: ['ЖАҚЫНДА', 'СКОРО', 'SOON'],
  inDevelopment: ['Бұл бөлім әзірленуде', 'Раздел в разработке', 'This section is in development'],
  inDevelopmentSub: [
    'Жақында осы жерде толық қызмет пайда болады.',
    'Скоро здесь появится полноценный сервис.',
    'The full service will appear here soon.',
  ],
  back: ['Артқа', 'Назад', 'Back'],

  // QR
  qrTitle: ['Электрондық пропуск', 'Электронный пропуск', 'Digital pass'],
  qrHint: [
    'Кіру бекетінде сканерге көрсетіңіз. Код әр 30 секунд сайын жаңарады.',
    'Покажите на КПП сканеру. Код обновляется каждые 30 секунд.',
    'Show it to the scanner at the checkpoint. The code refreshes every 30 seconds.',
  ],
  qrPlaceholder: ['QR код серверден келеді', 'QR-код придёт с сервера', 'QR code comes from the server'],

  // Профиль
  profileTitle: ['Профиль', 'Профиль', 'Profile'],
  language: ['Тіл', 'Язык', 'Language'],
  employeeNo: ['Табель нөмірі', 'Табельный номер', 'Employee No.'],
  position: ['Лауазымы', 'Должность', 'Position'],
  workplace: ['Жұмыс орны', 'Место работы', 'Workplace'],
  logout: ['Шығу', 'Выйти', 'Log out'],
  version: ['Нұсқа', 'Версия', 'Version'],
} satisfies Record<string, Tr>;

export type StringKey = keyof typeof strings;
