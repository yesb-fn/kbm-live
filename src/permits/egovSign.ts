// ЭЦҚ арқылы қол қою: eGov mobile / eGov Business (телефонда).
//
// НАҚТЫ ИНТЕГРАЦИЯ (кейін):
// 1. Smart Bridge (sb.egov.kz) арқылы «eGov mobile арқылы QR қол қою» сервисіне өтінім беру.
// 2. Біздің сервер API №1 береді: қол қоюға арналған деректер (наряд PDF/XML хэші).
// 3. Телефонда «кросс-қол қою»: eGov mobile динамикалық сілтеме арқылы ашылады:
//      https://mgovsign.page.link/?link={API_1}&apn=kz.mobile.mgov&isi=1476128386&ibi=kz.egov.mobile
//    (eGov Business үшін пакет атаулары интеграция кезінде нақтыланады)
// 4. Қызметкер eGov қосымшасында өз ЭЦҚ-сымен қол қояды → қолтаңба (CMS) біздің API №2-ге түседі.
// 5. Сервер қолтаңбаны тексереді (ҰКО сертификаты, ЖСН сәйкестігі) және нарядты келесі қадамға жібереді.
//
// ҚАЗІР: прототипте бұл қадам СИМУЛЯЦИЯ — ешқандай сыртқы қосымша ашылмайды.

export type SignApp = 'egov' | 'egovBusiness';

export const signAppLabel: Record<SignApp, string> = {
  egov: 'eGov mobile',
  egovBusiness: 'eGov Business',
};

/** Нақты интеграцияда қолданылатын сілтеме (прототипте шақырылмайды) */
export function buildMgovSignLink(api1Url: string) {
  const p = new URLSearchParams({ link: api1Url, apn: 'kz.mobile.mgov', isi: '1476128386', ibi: 'kz.egov.mobile' });
  return `https://mgovsign.page.link/?${p.toString()}`;
}

/** Симуляция: eGov-та қол қойылғандай күте тұрады */
export function simulateEgovSign(): Promise<{ ok: true; signedAt: string }> {
  return new Promise((resolve) => setTimeout(() => resolve({ ok: true, signedAt: new Date().toISOString() }), 2200));
}
