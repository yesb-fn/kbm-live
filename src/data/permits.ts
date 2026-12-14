// НАРЯД-РҰҚСАТ: деректер моделі және УАҚЫТША деректер.
// Барлық адамдар мен объектілер ойдан шығарылған (демо үшін).
import type { Tr } from '@/i18n/strings';
import { colors } from '@/theme/colors';
import type { IconName } from './mock';

export type PermitStatus = 'draft' | 'pending' | 'approved' | 'closed' | 'rejected';
export type Role = 'issuer' | 'admitter' | 'performer' | 'approver';
export type WorkTypeId = 'fire' | 'height' | 'earth' | 'gas' | 'confined' | 'electric';
export type Text = Tr | string;

export type Person = { id: string; name: string; initials: string; position: Tr };
export type Step = {
  role: Role;
  personId: string;
  signedAt?: string;
  signedVia?: 'egov' | 'egovBusiness'; // ЭЦҚ қай қосымша арқылы қойылды
  rejected?: boolean;
  comment?: string;
};
export type Measure = { id: MeasureId; value: Text; done: boolean };
export type Gas = { h2s: number; co: number; lel: number; o2: number; takenAt: string };

export type Permit = {
  id: string;
  kind: 'OR' | 'RVE';
  workType: WorkTypeId;
  object: string; // объект: ұңғыма, ГЗУ, КТП...
  shop: Tr;
  description: Text;
  start: string;
  end: string;
  status: PermitStatus;
  createdAt: string;
  steps: Step[];
  brigade: { personId: string; briefed: boolean }[];
  measures: Measure[];
  gas?: Gas;
  photos: { before: boolean; during: boolean; after: boolean };
  loto: { point: string; locked: boolean }[];
};

export const ME = 'me';

export const people: Person[] = [
  { id: ME, name: 'Сүйеуов Азамат', initials: 'АС', position: ['Мұнай өндіру шебері', 'Мастер по добыче нефти', 'Oil production foreman'] },
  { id: 'p1', name: 'Қасымов Ерлан', initials: 'ҚЕ', position: ['3-цех бастығы', 'Начальник цеха №3', 'Head of Shop 3'] },
  { id: 'p2', name: 'Жақсылықов Дәурен', initials: 'ЖД', position: ['Электргазбен дәнекерлеуші', 'Электрогазосварщик', 'Welder'] },
  { id: 'p3', name: 'Серікова Айгүл', initials: 'СА', position: ['ЕҚ және ҚТ инженері', 'Инженер по ОТ и ТБ', 'HSE engineer'] },
  { id: 'p4', name: 'Бекетов Нұрлан', initials: 'БН', position: ['Слесарь-жөндеуші', 'Слесарь-ремонтник', 'Fitter'] },
  { id: 'p5', name: 'Тәжібаев Руслан', initials: 'ТР', position: ['Монтажшы', 'Монтажник', 'Rigger'] },
  { id: 'p6', name: 'Оспанов Самат', initials: 'ОС', position: ['Электромонтер', 'Электромонтёр', 'Electrician'] },
  { id: 'p7', name: 'Әлиев Тимур', initials: 'ӘТ', position: ['Энергетик', 'Энергетик', 'Power engineer'] },
];
export const personById = (id: string) => people.find((p) => p.id === id) ?? people[0];

export const roleLabel: Record<Role, Tr> = {
  issuer: ['Наряд беруші', 'Выдающий наряд', 'Issuer'],
  admitter: ['Жұмысқа жіберуші', 'Допускающий', 'Admitter'],
  performer: ['Жұмыс жүргізуші', 'Производитель работ', 'Work leader'],
  approver: ['Келісуші (ҚТ инженері)', 'Согласующий (инженер ТБ)', 'Approver (HSE)'],
};
export const ROLE_ORDER: Role[] = ['issuer', 'admitter', 'performer', 'approver'];

export const statusInfo: Record<PermitStatus, { label: Tr; color: string; soft: string }> = {
  draft: { label: ['Жоба', 'Черновик', 'Draft'], color: colors.muted, soft: '#EEF1F5' },
  pending: { label: ['Келісуде', 'На согласовании', 'In approval'], color: colors.warn, soft: colors.warnSoft },
  approved: { label: ['Жұмыс жүруде', 'В работе', 'In progress'], color: colors.ok, soft: colors.okSoft },
  closed: { label: ['Жабылды', 'Закрыт', 'Closed'], color: colors.blue, soft: colors.blueSoft },
  rejected: { label: ['Қайтарылды', 'Отклонён', 'Rejected'], color: '#B42318', soft: '#FDECEC' },
};

export type WorkType = { id: WorkTypeId; kind: 'OR' | 'RVE'; icon: IconName; color: string; soft: string; name: Tr; extra: Text };
export const workTypes: WorkType[] = [
  {
    id: 'fire',
    kind: 'OR',
    icon: 'flame-outline',
    color: '#C2410C',
    soft: '#FFF1E6',
    name: ['Отпен жұмыс', 'Огневые работы', 'Hot work'],
    extra: [
      'Өрт сөндіргіш, кошма дайын. 5 м радиуста жанғыш заттар жоқ.',
      'Огнетушитель и кошма на месте. В радиусе 5 м нет горючих материалов.',
      'Extinguisher and fire blanket ready. No combustibles within 5 m.',
    ],
  },
  {
    id: 'height',
    kind: 'OR',
    icon: 'trending-up-outline',
    color: '#1565D8',
    soft: '#E8F0FC',
    name: ['Биіктіктегі жұмыс', 'Работы на высоте', 'Work at height'],
    extra: [
      'Қауіпсіздік белдігі, анкерлік нүкте тексерілді.',
      'Страховочная привязь и анкерная точка проверены.',
      'Harness and anchor point checked.',
    ],
  },
  {
    id: 'earth',
    kind: 'OR',
    icon: 'construct-outline',
    color: '#8A5A12',
    soft: '#FBF1DF',
    name: ['Жер жұмыстары', 'Земляные работы', 'Excavation'],
    extra: [
      'Жер асты коммуникациялары картадан тексерілді.',
      'Подземные коммуникации сверены со схемой.',
      'Underground utilities checked against the plan.',
    ],
  },
  {
    id: 'gas',
    kind: 'OR',
    icon: 'cloud-outline',
    color: '#6E3FC9',
    soft: '#F3EEFC',
    name: ['Газ қауіпті жұмыс', 'Газоопасные работы', 'Gas-hazardous work'],
    extra: ['Газтұмылдырық, тұрақты газ талдау.', 'Противогазы, непрерывный газоанализ.', 'Gas masks, continuous gas monitoring.'],
  },
  {
    id: 'confined',
    kind: 'OR',
    icon: 'cube-outline',
    color: '#0E7490',
    soft: '#E0F4F8',
    name: ['Тұйық кеңістік', 'Замкнутое пространство', 'Confined space'],
    extra: [
      'Бақылаушы кіре берісте, құтқару жабдығы дайын.',
      'Наблюдающий у входа, спасательное снаряжение готово.',
      'Attendant at entry, rescue kit ready.',
    ],
  },
  {
    id: 'electric',
    kind: 'RVE',
    icon: 'flash-outline',
    color: '#B45309',
    soft: '#FEF3C7',
    name: ['Электр қондырғылары', 'Электроустановки', 'Electrical work'],
    extra: [
      'Кернеудің жоқтығы тексерілді, жерге тұйықтау орнатылды.',
      'Проверено отсутствие напряжения, установлено заземление.',
      'Absence of voltage verified, earthing applied.',
    ],
  },
];
export const workTypeById = (id: WorkTypeId) => workTypes.find((w) => w.id === id) ?? workTypes[0];

export type MeasureId = 'stop' | 'disconnect' | 'install' | 'gas' | 'fence' | 'height' | 'warn' | 'rail' | 'route' | 'extra';
export const measureLabels: { id: MeasureId; n: string; label: Tr }[] = [
  { id: 'stop', n: '5.1', label: ['Тоқтату', 'Остановить', 'Stop'] },
  { id: 'disconnect', n: '5.2', label: ['Ажырату', 'Отключить', 'Disconnect'] },
  { id: 'install', n: '5.3', label: ['Бітеуіш орнату', 'Установить заглушку', 'Install blanks'] },
  { id: 'gas', n: '5.4', label: ['Ауа сынамасы', 'Анализ воздушной среды', 'Gas test'] },
  { id: 'fence', n: '5.5', label: ['Қоршау', 'Оградить', 'Barricade'] },
  { id: 'height', n: '5.6', label: ['Биіктіктегі шаралар', 'Меры на высоте', 'Work-at-height measures'] },
  { id: 'warn', n: '5.7', label: ['Ескерту', 'Предупредить', 'Notify'] },
  { id: 'rail', n: '5.8', label: ['Темір жол шаралары', 'Меры у ж/д путей', 'Railway measures'] },
  { id: 'route', n: '5.9', label: ['Жұмыс орнына маршрут', 'Маршрут к месту работ', 'Route to site'] },
  { id: 'extra', n: '5.10', label: ['Қосымша шаралар', 'Доп. мероприятия', 'Additional measures'] },
];

/** Жұмыс түріне қарай шаралар автоматты толтырылады — ЭНД-де бұл қолмен жазылады */
export function measuresTemplate(type: WorkTypeId, object: string): Measure[] {
  const wt = workTypeById(type);
  const NA: Tr = ['Қажет емес', 'Не требуется', 'Not required'];
  const v: Record<MeasureId, Text> = {
    stop: object ? `${object}` : NA,
    disconnect: ['Жетекті ажырату, ысырманы жабу', 'Отключить привод, закрыть задвижку', 'Isolate drive, close valve'],
    install: type === 'fire' || type === 'gas' ? ['Бітеуіш орнату', 'Установить заглушку', 'Install blank'] : NA,
    gas:
      type === 'height' || type === 'earth' || type === 'electric'
        ? NA
        : ['Жұмыс алдында және әр 2 сағат сайын', 'Перед работой и каждые 2 часа', 'Before work and every 2 hours'],
    fence: ['«Адамдар жұмыс істейді» белгісін ілу', 'Вывесить «Не включать, работают люди»', 'Post “Do not switch on – people at work”'],
    height: type === 'height' ? ['Белдік, анкерлік нүкте, қоршау', 'Привязь, анкер, ограждение', 'Harness, anchor, guardrail'] : NA,
    warn: ['Диспетчерге хабарлау', 'Уведомить диспетчера', 'Notify dispatcher'],
    rail: NA,
    route: object ? `${object}` : '',
    extra: wt.extra,
  };
  return measureLabels.map((m) => ({ id: m.id, value: v[m.id], done: false }));
}

/** Газ талдау шектері (демо, кәсіпорын нормасына сай бапталады) */
export const gasLimits = { h2s: 5, co: 20, lel: 10, o2: [19.5, 23.5] as [number, number] };
export function gasOk(g: Gas) {
  return g.h2s <= gasLimits.h2s && g.co <= gasLimits.co && g.lel <= gasLimits.lel && g.o2 >= gasLimits.o2[0] && g.o2 <= gasLimits.o2[1];
}

// --- демо деректер: уақыт әрдайым "бүгінге" қатысты есептеледі ---
function at(dayOffset: number, h: number, m = 0) {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
}
const done = (ms: Measure[]) => ms.map((x) => ({ ...x, done: true }));

export const initialPermits: Permit[] = [
  {
    id: 'OR-2026-0142',
    kind: 'OR',
    workType: 'fire',
    object: 'ГЗУ-14, ұңғыма 1207',
    shop: ['3-цех', 'Цех №3', 'Shop 3'],
    description: [
      'Шығару желісін бөлшектеу, сағаны қайта байлау.',
      'Демонтаж выкидной линии, переобвязка устья.',
      'Remove flowline, re-pipe the wellhead.',
    ],
    start: at(0, 9),
    end: at(0, 18),
    status: 'pending',
    createdAt: at(0, 7, 20),
    steps: [
      { role: 'issuer', personId: 'p1', signedAt: at(0, 7, 42), signedVia: 'egov' },
      { role: 'admitter', personId: ME },
      { role: 'performer', personId: 'p2' },
      { role: 'approver', personId: 'p3' },
    ],
    brigade: [
      { personId: 'p2', briefed: true },
      { personId: 'p4', briefed: true },
      { personId: 'p5', briefed: false },
    ],
    measures: done(measuresTemplate('fire', 'ГЗУ-14, ұңғыма 1207')),
    gas: { h2s: 0, co: 2, lel: 0, o2: 20.9, takenAt: at(0, 7, 35) },
    photos: { before: false, during: false, after: false },
    loto: [{ point: 'Ысырма Ду-100, ұңғыма 1207', locked: true }],
  },
  {
    id: 'OR-2026-0139',
    kind: 'OR',
    workType: 'height',
    object: 'Резервуар РВС-2000 №3',
    shop: ['3-цех', 'Цех №3', 'Shop 3'],
    description: [
      'Резервуар төбесіндегі тыныс алу клапанын ауыстыру.',
      'Замена дыхательного клапана на крыше резервуара.',
      'Replace breather valve on tank roof.',
    ],
    start: at(0, 8),
    end: at(0, 17),
    status: 'approved',
    createdAt: at(-1, 16),
    steps: [
      { role: 'issuer', personId: 'p1', signedAt: at(-1, 16, 30), signedVia: 'egov' },
      { role: 'admitter', personId: ME, signedAt: at(0, 7, 5), signedVia: 'egov' },
      { role: 'performer', personId: 'p4', signedAt: at(0, 7, 12), signedVia: 'egov' },
      { role: 'approver', personId: 'p3', signedAt: at(0, 7, 30), signedVia: 'egov' },
    ],
    brigade: [
      { personId: 'p4', briefed: true },
      { personId: 'p5', briefed: true },
    ],
    measures: done(measuresTemplate('height', 'РВС-2000 №3')),
    photos: { before: true, during: true, after: false },
    loto: [],
  },
  {
    id: 'RVE-2026-0031',
    kind: 'RVE',
    workType: 'electric',
    object: 'КТП-6/0,4 кВ №2',
    shop: ['Электр цехы', 'Электроцех', 'Electrical shop'],
    description: ['Ажыратқышты профилактикалық тексеру.', 'Профилактический осмотр рубильника.', 'Preventive check of the switch.'],
    start: at(0, 14),
    end: at(0, 18),
    status: 'pending',
    createdAt: at(0, 10),
    steps: [
      { role: 'issuer', personId: 'p7', signedAt: at(0, 10, 15), signedVia: 'egov' },
      { role: 'admitter', personId: ME, signedAt: at(0, 10, 40), signedVia: 'egov' },
      { role: 'performer', personId: 'p6', signedAt: at(0, 11, 2), signedVia: 'egov' },
      { role: 'approver', personId: 'p3' },
    ],
    brigade: [{ personId: 'p6', briefed: true }],
    measures: done(measuresTemplate('electric', 'КТП-6/0,4 кВ №2')),
    photos: { before: false, during: false, after: false },
    loto: [
      { point: 'РЛНД-6 кВ жетегі', locked: true },
      { point: '0,4 кВ автомат №1', locked: true },
    ],
  },
  {
    id: 'OR-2026-0128',
    kind: 'OR',
    workType: 'earth',
    object: 'ҚСС-2 құбыр трассасы',
    shop: ['1-цех', 'Цех №1', 'Shop 1'],
    description: [
      'Құбырды ашу және оқшаулауын қалпына келтіру.',
      'Вскрытие трубопровода и восстановление изоляции.',
      'Expose pipeline and restore insulation.',
    ],
    start: at(-1, 8),
    end: at(-1, 17),
    status: 'closed',
    createdAt: at(-2, 15),
    steps: [
      { role: 'issuer', personId: 'p1', signedAt: at(-2, 15, 20), signedVia: 'egov' },
      { role: 'admitter', personId: ME, signedAt: at(-1, 7, 30), signedVia: 'egov' },
      { role: 'performer', personId: 'p5', signedAt: at(-1, 7, 40), signedVia: 'egov' },
      { role: 'approver', personId: 'p3', signedAt: at(-1, 7, 55), signedVia: 'egov' },
    ],
    brigade: [
      { personId: 'p5', briefed: true },
      { personId: 'p4', briefed: true },
    ],
    measures: done(measuresTemplate('earth', 'ҚСС-2')),
    photos: { before: true, during: true, after: true },
    loto: [],
  },
];

/** Келесі қол қоюшы (кезек) */
export function nextStep(p: Permit): Step | undefined {
  if (p.status !== 'pending') return undefined;
  return p.steps.find((s) => !s.signedAt);
}
export function needsMySignature(p: Permit) {
  return nextStep(p)?.personId === ME;
}
