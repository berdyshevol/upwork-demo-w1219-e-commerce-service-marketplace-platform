import type { Lang } from './types';

export const LANGS: Lang[] = ['en', 'ar'];
export const LANG_COOKIE = 'sm_lang';

const en = {
  'brand': 'ServiceMatch',
  'brand.tagline': 'Instant quotes from vetted home-service providers',
  'nav.services': 'Services',
  'nav.bookings': 'My Bookings',
  'nav.settings': 'Settings',
  'lang.switch': 'العربية',
  'lang.current': 'English',

  'catalogue.title': 'What needs doing at home?',
  'catalogue.subtitle':
    'Pick a service, answer a few questions, and compare live prices from every provider covering your area.',
  'catalogue.from': 'from',
  'catalogue.cta': 'Get quotes',

  'questions.step': 'Step {n} of {m}',
  'questions.subtitle': 'These questions come from seeded config — they set the price directly.',
  'questions.required': 'Answer this question to continue',
  'questions.error': 'Please answer every required question before continuing.',
  'questions.continue': 'Choose area & time',
  'questions.running': 'Indicative price so far',
  'questions.runningNote': 'Before provider rate and area surcharge.',
  'toggle.on': 'Included',
  'toggle.off': 'Not included',

  'when.title': 'Where and when?',
  'when.zone': 'Service area',
  'when.slot': 'Time slot',
  'when.slotHint': 'Next 7 days, three windows a day. Greyed slots have no provider free in this area.',
  'when.fullyBooked': 'No provider free',
  'when.continue': 'Compare provider quotes',
  'when.pickBoth': 'Pick an area and a time slot to continue.',
  'window.morning': 'Morning',
  'window.afternoon': 'Afternoon',
  'window.evening': 'Evening',

  'quotes.title': 'Quotes for your job',
  'quotes.count': '{n} providers available',
  'quotes.sort': 'Sort by',
  'quotes.sortPrice': 'Cheapest first',
  'quotes.sortRating': 'Top rated',
  'quotes.showBreakdown': 'Show price breakdown',
  'quotes.hideBreakdown': 'Hide price breakdown',
  'quotes.total': 'Total',
  'quotes.reviews': 'reviews',
  'quotes.jobs': 'jobs done',
  'quotes.nextFree': 'Next free',
  'quotes.book': 'Book this provider',
  'quotes.hiddenOutOfZone': '{n} provider(s) hidden — they do not cover {zone}.',
  'quotes.hiddenBusy': '{n} provider(s) hidden — already booked in this slot.',
  'quotes.emptyTitle': 'No providers are free for this slot',
  'quotes.emptyBody':
    'Every provider covering this area is already booked in the window you chose. Pick another time, or a different area.',
  'quotes.changeSlot': 'Change area or time',
  'quotes.editAnswers': 'Edit answers',

  'checkout.title': 'Confirm and pay',
  'checkout.simulated': 'Simulated payment — no real gateway, no card is ever charged.',
  'checkout.name': 'Name on card',
  'checkout.card': 'Card number',
  'checkout.expiry': 'Expiry',
  'checkout.cvc': 'CVC',
  'checkout.pay': 'Pay {amount} and confirm',
  'checkout.error': 'Enter a cardholder name and a 16-digit card number to continue.',
  'checkout.summary': 'Order summary',

  'booking.title': 'Booking confirmed',
  'booking.subtitle': 'Your provider has the job. Keep this reference for the visit.',
  'booking.ref': 'Booking reference',
  'booking.provider': 'Provider',
  'booking.slot': 'Time slot',
  'booking.area': 'Service area',
  'booking.answers': 'Your answers',
  'booking.total': 'Total paid (simulated)',
  'booking.scope': 'Scope of work',
  'booking.viewAll': 'See all my bookings',
  'booking.notFound': 'That booking reference is not in this browser.',

  'scope.template': 'Generated from your answers',
  'scope.ai': 'Written by AI',
  'scope.generate': 'Rewrite with AI',
  'scope.working': 'Writing…',
  'scope.hint': 'Choose a provider and paste your API key in Settings to enable live AI.',
  'scope.shared':
    "Answering on the author's shared key, this takes a while. Add your own key in Settings for instant replies.",
  'scope.off': 'Live AI is off on this deployment. Add your own key in Settings to enable it.',
  'scope.failed': 'The AI call did not come back. The summary below is the generated one.',

  'bookings.title': 'My Bookings',
  'bookings.subtitle': 'Held in a cookie in this browser, so they survive a reload.',
  'bookings.empty': 'No bookings yet.',
  'bookings.emptyCta': 'Browse services',
  'bookings.view': 'View',

  'settings.title': 'AI settings',
  'settings.subtitle':
    'Bring your own key. It is saved in this browser only and calls go straight from your browser to the provider.',
  'settings.provider': 'Provider',
  'settings.key': '{provider} API key',
  'settings.model': 'Model',
  'settings.save': 'Save key',
  'settings.clear': 'Clear key',
  'settings.saved': 'Saved. AI features now use your key.',
  'settings.cleared': 'Cleared. AI features fall back to the shared endpoint.',
  'settings.none': 'No key saved. AI features run on the shared endpoint, which is slow.',
  'settings.active': 'Using your own key.',

  'common.back': 'Back',
  'common.of': 'of',
  'demo.note': 'Demo data lives in your browser. Clearing cookies resets it.',
};

const ar: Record<keyof typeof en, string> = {
  'brand': 'سيرفس ماتش',
  'brand.tagline': 'عروض أسعار فورية من مزودي خدمات منزلية موثوقين',
  'nav.services': 'الخدمات',
  'nav.bookings': 'حجوزاتي',
  'nav.settings': 'الإعدادات',
  'lang.switch': 'English',
  'lang.current': 'العربية',

  'catalogue.title': 'ما الذي يحتاج إلى إنجاز في منزلك؟',
  'catalogue.subtitle':
    'اختر خدمة، أجب عن بضعة أسئلة، وقارن الأسعار الحية من كل مزود يغطي منطقتك.',
  'catalogue.from': 'ابتداءً من',
  'catalogue.cta': 'احصل على عروض',

  'questions.step': 'الخطوة {n} من {m}',
  'questions.subtitle': 'هذه الأسئلة تأتي من ملف إعدادات مُعبأ مسبقًا وتحدد السعر مباشرة.',
  'questions.required': 'أجب عن هذا السؤال للمتابعة',
  'questions.error': 'يرجى الإجابة عن كل سؤال مطلوب قبل المتابعة.',
  'questions.continue': 'اختر المنطقة والوقت',
  'questions.running': 'السعر التقريبي حتى الآن',
  'questions.runningNote': 'قبل سعر المزود ورسوم المنطقة.',
  'toggle.on': 'مشمول',
  'toggle.off': 'غير مشمول',

  'when.title': 'أين ومتى؟',
  'when.zone': 'منطقة الخدمة',
  'when.slot': 'الموعد',
  'when.slotHint': 'الأيام السبعة القادمة، ثلاث فترات يوميًا. المواعيد الباهتة لا يتوفر فيها مزود في هذه المنطقة.',
  'when.fullyBooked': 'لا يوجد مزود متاح',
  'when.continue': 'قارن عروض المزودين',
  'when.pickBoth': 'اختر منطقة وموعدًا للمتابعة.',
  'window.morning': 'صباحًا',
  'window.afternoon': 'بعد الظهر',
  'window.evening': 'مساءً',

  'quotes.title': 'عروض الأسعار لمهمتك',
  'quotes.count': '{n} مزودين متاحين',
  'quotes.sort': 'ترتيب حسب',
  'quotes.sortPrice': 'الأرخص أولًا',
  'quotes.sortRating': 'الأعلى تقييمًا',
  'quotes.showBreakdown': 'عرض تفاصيل السعر',
  'quotes.hideBreakdown': 'إخفاء تفاصيل السعر',
  'quotes.total': 'الإجمالي',
  'quotes.reviews': 'تقييم',
  'quotes.jobs': 'مهمة منجزة',
  'quotes.nextFree': 'أقرب موعد',
  'quotes.book': 'احجز هذا المزود',
  'quotes.hiddenOutOfZone': 'تم إخفاء {n} مزود — لا يغطون {zone}.',
  'quotes.hiddenBusy': 'تم إخفاء {n} مزود — محجوزون في هذا الموعد.',
  'quotes.emptyTitle': 'لا يوجد مزود متاح في هذا الموعد',
  'quotes.emptyBody':
    'كل مزود يغطي هذه المنطقة محجوز بالفعل في الفترة التي اخترتها. اختر وقتًا آخر أو منطقة مختلفة.',
  'quotes.changeSlot': 'غيّر المنطقة أو الوقت',
  'quotes.editAnswers': 'تعديل الإجابات',

  'checkout.title': 'التأكيد والدفع',
  'checkout.simulated': 'دفع محاكى — لا توجد بوابة دفع حقيقية ولن يتم خصم أي مبلغ.',
  'checkout.name': 'الاسم على البطاقة',
  'checkout.card': 'رقم البطاقة',
  'checkout.expiry': 'تاريخ الانتهاء',
  'checkout.cvc': 'رمز التحقق',
  'checkout.pay': 'ادفع {amount} وأكّد الحجز',
  'checkout.error': 'أدخل اسم حامل البطاقة ورقم بطاقة من ١٦ خانة للمتابعة.',
  'checkout.summary': 'ملخص الطلب',

  'booking.title': 'تم تأكيد الحجز',
  'booking.subtitle': 'استلم المزود المهمة. احتفظ بهذا الرقم المرجعي للزيارة.',
  'booking.ref': 'الرقم المرجعي للحجز',
  'booking.provider': 'المزود',
  'booking.slot': 'الموعد',
  'booking.area': 'منطقة الخدمة',
  'booking.answers': 'إجاباتك',
  'booking.total': 'الإجمالي المدفوع (محاكى)',
  'booking.scope': 'نطاق العمل',
  'booking.viewAll': 'عرض كل حجوزاتي',
  'booking.notFound': 'هذا الرقم المرجعي غير موجود في هذا المتصفح.',

  'scope.template': 'مُولَّد من إجاباتك',
  'scope.ai': 'مكتوب بالذكاء الاصطناعي',
  'scope.generate': 'أعد الصياغة بالذكاء الاصطناعي',
  'scope.working': 'جارٍ الكتابة…',
  'scope.hint': 'اختر مزودًا وألصق مفتاح API في الإعدادات لتفعيل الذكاء الاصطناعي الحي.',
  'scope.shared':
    'تتم الإجابة عبر المفتاح المشترك للمؤلف، وهذا يستغرق وقتًا. أضف مفتاحك في الإعدادات للحصول على رد فوري.',
  'scope.off': 'الذكاء الاصطناعي الحي معطّل في هذا النشر. أضف مفتاحك في الإعدادات لتفعيله.',
  'scope.failed': 'لم يصل رد الذكاء الاصطناعي. الملخص أدناه هو النص المُولَّد.',

  'bookings.title': 'حجوزاتي',
  'bookings.subtitle': 'محفوظة في ملف تعريف ارتباط داخل هذا المتصفح، لذا تبقى بعد إعادة التحميل.',
  'bookings.empty': 'لا توجد حجوزات بعد.',
  'bookings.emptyCta': 'تصفح الخدمات',
  'bookings.view': 'عرض',

  'settings.title': 'إعدادات الذكاء الاصطناعي',
  'settings.subtitle':
    'استخدم مفتاحك الخاص. يُحفظ في هذا المتصفح فقط وتذهب الطلبات من متصفحك إلى المزود مباشرة.',
  'settings.provider': 'المزود',
  'settings.key': 'مفتاح {provider} API',
  'settings.model': 'النموذج',
  'settings.save': 'حفظ المفتاح',
  'settings.clear': 'مسح المفتاح',
  'settings.saved': 'تم الحفظ. ستستخدم ميزات الذكاء الاصطناعي مفتاحك الآن.',
  'settings.cleared': 'تم المسح. ستعود ميزات الذكاء الاصطناعي إلى النقطة المشتركة.',
  'settings.none': 'لا يوجد مفتاح محفوظ. تعمل ميزات الذكاء الاصطناعي عبر نقطة مشتركة بطيئة.',
  'settings.active': 'يتم استخدام مفتاحك الخاص.',

  'common.back': 'رجوع',
  'common.of': 'من',
  'demo.note': 'بيانات العرض محفوظة في متصفحك. مسح ملفات تعريف الارتباط يعيد ضبطها.',
};

export type MessageKey = keyof typeof en;

const DICTS: Record<Lang, Record<MessageKey, string>> = { en, ar };

export function isLang(value: unknown): value is Lang {
  return value === 'en' || value === 'ar';
}

export function translator(lang: Lang) {
  return (key: MessageKey, vars?: Record<string, string | number>): string => {
    let out = DICTS[lang][key] ?? DICTS.en[key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v));
    }
    return out;
  };
}

export type T = ReturnType<typeof translator>;

export function dir(lang: Lang): 'rtl' | 'ltr' {
  return lang === 'ar' ? 'rtl' : 'ltr';
}

/** Latin digits in both languages so a price is comparable at a glance. */
export function money(amount: number, lang: Lang): string {
  const n = Math.round(amount).toLocaleString('en-US');
  return lang === 'ar' ? `${n} د.إ` : `AED ${n}`;
}

/** Picks `<field>_<lang>` off any seeded record, falling back to English. */
export function localized(obj: object, field: string, lang: Lang): string {
  const record = obj as Record<string, unknown>;
  const value = record[`${field}_${lang}`] ?? record[`${field}_en`];
  return typeof value === 'string' ? value : '';
}
