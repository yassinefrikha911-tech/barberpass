"use client";

import { useEffect, useState } from "react";

export type Lang = "fr" | "ar" | "en";

const fr = {
  loading: "Chargement...",
  createShopTitle: "Créez votre salon de coiffure",
  shopNamePlaceholder: "Nom du salon",
  renameLabel: "Nom du salon",
  nameInvalid: "Le nom ne peut pas être vide.",
  createShopBtn: "Créer le salon",
  targetLabel: "Visites nécessaires pour une récompense",
  save: "Enregistrer",
  saved: "Enregistré",
  targetInvalid: "Entrez un nombre entre 1 et 100.",
  qrTitle: "Code QR du salon",
  openCustomerPage: "Ouvrir la page client",
  copyLink: "Copier le lien",
  printPoster: "Imprimer l'affiche",
  copied: "Lien copié",
  addCustomerTitle: "Ajouter un client",
  namePlaceholder: "Nom du client",
  phonePlaceholder: "Numéro de téléphone",
  addCustomer: "Ajouter",
  searchPlaceholder: "Rechercher par nom ou téléphone",
  addVisit: "Ajouter une visite",
  redeem: "Utiliser la récompense",
  visitsProgress: "{p}/{n} visites",
  rewardsLine: "{a} récompense(s) disponible(s) · {r} utilisée(s)",
  lastVisit: "Dernière visite : {d}",
  noVisitYet: "Aucune visite pour l'instant",
  noResults: "Aucun client trouvé.",
  noCustomers: "Aucun client pour l'instant. Ajoutez le premier !",
  customersCount: "{n} client(s)",
  phoneInvalid: "Numéro invalide (8 chiffres minimum).",
  phoneExists: "Ce numéro est déjà enregistré.",
  visitToday: "Une visite a déjà été ajoutée aujourd'hui pour ce client.",
  genericError: "Une erreur est survenue. Réessayez.",
  customerAdded: "{name} a été ajouté.",
  visitAdded: "Visite ajoutée pour {name}.",
  rewardRedeemed: "Récompense utilisée pour {name}.",
  confirmRedeem: "Confirmer l'utilisation de la récompense pour {name} ?",
  cardPrompt: "Entrez votre numéro de téléphone pour voir votre carte",
  showCard: "Voir ma carte",
  hello: "Bonjour {name} !",
  progressText: "{p} sur {n} visites avant votre prochaine récompense",
  rewardBanner: "🎁 Vous avez {a} récompense(s) à utiliser ! Montrez cet écran à votre coiffeur.",
  totals: "Visites au total : {v} · Récompenses utilisées : {r}",
  notFoundCard: "Aucune carte trouvée pour ce numéro. Demandez à votre coiffeur de vous enregistrer.",
  shopNotFound: "Ce salon est introuvable.",
  deleteBtn: "Supprimer",
  confirmDelete: "Supprimer {name} ? Ses visites et récompenses seront supprimées définitivement.",
  customerDeleted: "{name} a été supprimé.",
  cardLabel: "CARTE DE FIDÉLITÉ",
  newHere: "Nouveau ? Créez votre carte",
  haveCard: "J'ai déjà une carte",
  signupTitle: "Créer ma carte de fidélité",
  yourName: "Votre nom",
  acceptReminders: "J'accepte de recevoir des rappels de coupe sur WhatsApp (facultatif)",
  createCard: "Créer ma carte",
  welcome: "Bienvenue {name} ! Votre carte est prête.",
  leftText: "Encore {n} visite(s) avant votre récompense",
  otherCard: "Voir une autre carte",
  tooMany: "Trop d'inscriptions en ce moment. Demandez à votre coiffeur de vous inscrire.",
  nameInvalidC: "Entrez votre nom (2 caractères minimum).",
  statVisits: "visites",
  statRewards: "récompenses utilisées",
  statDays: "jours depuis votre dernière visite",
  rewardReady: "RÉCOMPENSE PRÊTE",
  cutHint: "Glissez les ciseaux pour l'ouvrir",
  cutOpen: "Ouvrir",
  onUs: "Votre prochaine visite est offerte !",
  showBarber: "Montrez cet écran à votre coiffeur pour en profiter.",
  cutAgain: "Rejouer l'animation",
  homeBenefit: "Retrouvez votre carte en un clic, sans QR code.",
  addHome: "Ajouter à l'écran d'accueil",
  iosHint: "Sur iPhone : touchez Partager, puis « Sur l'écran d'accueil ».",
  menuHint: "Ouvrez le menu du navigateur (⋮) puis « Ajouter à l'écran d'accueil ».",
};

export type Key = keyof typeof fr;

const ar: Record<Key, string> = {
  loading: "جارٍ التحميل...",
  createShopTitle: "أنشئ صالون الحلاقة الخاص بك",
  shopNamePlaceholder: "اسم الصالون",
  renameLabel: "اسم الصالون",
  nameInvalid: "لا يمكن أن يكون الاسم فارغًا.",
  createShopBtn: "إنشاء الصالون",
  targetLabel: "عدد الزيارات للحصول على مكافأة",
  save: "حفظ",
  saved: "تم الحفظ",
  targetInvalid: "أدخل عددًا بين 1 و 100.",
  qrTitle: "رمز QR للصالون",
  openCustomerPage: "فتح صفحة الحريف",
  copyLink: "نسخ الرابط",
  printPoster: "طباعة الملصق",
  copied: "تم نسخ الرابط",
  addCustomerTitle: "إضافة حريف",
  namePlaceholder: "اسم الحريف",
  phonePlaceholder: "رقم الهاتف",
  addCustomer: "إضافة",
  searchPlaceholder: "بحث بالاسم أو رقم الهاتف",
  addVisit: "إضافة زيارة",
  redeem: "استعمال المكافأة",
  visitsProgress: "{p}/{n} زيارات",
  rewardsLine: "مكافآت: {a} متاحة · {r} مستعملة",
  lastVisit: "آخر زيارة: {d}",
  noVisitYet: "لا توجد زيارة بعد",
  noResults: "لا يوجد حريف بهذا الاسم.",
  noCustomers: "لا يوجد حرفاء بعد. أضف أول حريف!",
  customersCount: "عدد الحرفاء: {n}",
  phoneInvalid: "رقم الهاتف غير صحيح (8 أرقام على الأقل).",
  phoneExists: "هذا الرقم مسجّل بالفعل.",
  visitToday: "تمت إضافة زيارة لهذا الحريف اليوم.",
  genericError: "حدث خطأ. حاول مرة أخرى.",
  customerAdded: "تمت إضافة {name}.",
  visitAdded: "تمت إضافة زيارة لـ {name}.",
  rewardRedeemed: "تم استعمال المكافأة لـ {name}.",
  confirmRedeem: "تأكيد استعمال المكافأة لـ {name}؟",
  cardPrompt: "أدخل رقم هاتفك لعرض بطاقتك",
  showCard: "عرض بطاقتي",
  hello: "مرحبا {name}!",
  progressText: "{p} من {n} زيارات للمكافأة القادمة",
  rewardBanner: "🎁 لديك {a} مكافأة! أظهر هذه الشاشة للحلاق.",
  totals: "مجموع الزيارات: {v} · المكافآت المستعملة: {r}",
  notFoundCard: "لم نجد بطاقة بهذا الرقم. اطلب من الحلاق تسجيلك.",
  shopNotFound: "هذا الصالون غير موجود.",
  deleteBtn: "حذف",
  confirmDelete: "حذف {name}؟ ستُحذف زياراته ومكافآته نهائيًا.",
  customerDeleted: "تم حذف {name}.",
  cardLabel: "بطاقة الوفاء",
  newHere: "جديد؟ أنشئ بطاقتك",
  haveCard: "لدي بطاقة بالفعل",
  signupTitle: "إنشاء بطاقة الوفاء الخاصة بي",
  yourName: "اسمك",
  acceptReminders: "أوافق على تلقي تذكيرات الحلاقة عبر واتساب (اختياري)",
  createCard: "إنشاء بطاقتي",
  welcome: "مرحبا {name}! بطاقتك جاهزة.",
  leftText: "بقيت {n} زيارة للحصول على المكافأة",
  otherCard: "عرض بطاقة أخرى",
  tooMany: "عدد كبير من التسجيلات حاليًا. اطلب من الحلاق تسجيلك.",
  nameInvalidC: "أدخل اسمك (حرفان على الأقل).",
  statVisits: "زيارات",
  statRewards: "مكافآت مستعملة",
  statDays: "يومًا منذ آخر زيارة",
  rewardReady: "المكافأة جاهزة",
  cutHint: "اسحب المقص لفتحها",
  cutOpen: "فتح",
  onUs: "زيارتك القادمة علينا!",
  showBarber: "أظهر هذه الشاشة للحلاق للاستفادة منها.",
  cutAgain: "إعادة الحركة",
  homeBenefit: "اعثر على بطاقتك بنقرة واحدة دون الحاجة إلى رمز QR.",
  addHome: "إضافة إلى الشاشة الرئيسية",
  iosHint: "على الآيفون: اضغط على مشاركة ثم «إضافة إلى الشاشة الرئيسية».",
  menuHint: "افتح قائمة المتصفح (⋮) ثم اختر «إضافة إلى الشاشة الرئيسية».",
};

const en: Record<Key, string> = {
  loading: "Loading...",
  createShopTitle: "Create your barbershop",
  shopNamePlaceholder: "Shop name",
  renameLabel: "Shop name",
  nameInvalid: "The name can't be empty.",
  createShopBtn: "Create shop",
  targetLabel: "Visits needed for a reward",
  save: "Save",
  saved: "Saved",
  targetInvalid: "Enter a number between 1 and 100.",
  qrTitle: "Shop QR code",
  openCustomerPage: "Open customer page",
  copyLink: "Copy link",
  printPoster: "Print poster",
  copied: "Link copied",
  addCustomerTitle: "Add a customer",
  namePlaceholder: "Customer name",
  phonePlaceholder: "Phone number",
  addCustomer: "Add",
  searchPlaceholder: "Search by name or phone",
  addVisit: "Add visit",
  redeem: "Redeem reward",
  visitsProgress: "{p}/{n} visits",
  rewardsLine: "{a} reward(s) available · {r} redeemed",
  lastVisit: "Last visit: {d}",
  noVisitYet: "No visits yet",
  noResults: "No customer found.",
  noCustomers: "No customers yet. Add your first one!",
  customersCount: "{n} customer(s)",
  phoneInvalid: "Invalid number (at least 8 digits).",
  phoneExists: "This phone number is already registered.",
  visitToday: "A visit was already added today for this customer.",
  genericError: "Something went wrong. Please try again.",
  customerAdded: "{name} was added.",
  visitAdded: "Visit added for {name}.",
  rewardRedeemed: "Reward redeemed for {name}.",
  confirmRedeem: "Confirm redeeming the reward for {name}?",
  cardPrompt: "Enter your phone number to see your card",
  showCard: "Show my card",
  hello: "Hello {name}!",
  progressText: "{p} of {n} visits toward your next reward",
  rewardBanner: "🎁 You have {a} reward(s) to claim! Show this screen to your barber.",
  totals: "Total visits: {v} · Rewards used: {r}",
  notFoundCard: "No card found for this number. Ask your barber to register you.",
  shopNotFound: "This barbershop was not found.",
  deleteBtn: "Delete",
  confirmDelete: "Delete {name}? Their visits and rewards will be permanently deleted.",
  customerDeleted: "{name} was deleted.",
  cardLabel: "LOYALTY CARD",
  newHere: "New here? Create your card",
  haveCard: "I already have a card",
  signupTitle: "Create my loyalty card",
  yourName: "Your name",
  acceptReminders: "I agree to receive haircut reminders on WhatsApp (optional)",
  createCard: "Create my card",
  welcome: "Welcome {name}! Your card is ready.",
  leftText: "{n} more visit(s) until your reward",
  otherCard: "View another card",
  tooMany: "Too many sign-ups right now. Ask your barber to register you.",
  nameInvalidC: "Enter your name (at least 2 characters).",
  statVisits: "visits",
  statRewards: "rewards used",
  statDays: "days since your last visit",
  rewardReady: "REWARD READY",
  cutHint: "Drag the scissors to open it",
  cutOpen: "Open",
  onUs: "Your next visit is on us!",
  showBarber: "Show this screen to your barber to claim it.",
  cutAgain: "Replay",
  homeBenefit: "Find your card in one tap, no QR code needed.",
  addHome: "Add to home screen",
  iosHint: "On iPhone: tap Share, then “Add to Home Screen”.",
  menuHint: "Open the browser menu (⋮), then “Add to Home screen”.",
};

const dict: Record<Lang, Record<Key, string>> = { fr, ar, en };
const locales: Record<Lang, string> = { fr: "fr-FR", ar: "ar-TN", en: "en-GB" };

export function useLang() {
  const [lang, setLangState] = useState<Lang>("fr");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("barberpass-lang");
      if (saved === "fr" || saved === "ar" || saved === "en") setLangState(saved);
    } catch { }
  }, []);

  function setLang(l: Lang) {
    setLangState(l);
    try {
      localStorage.setItem("barberpass-lang", l);
    } catch { }
  }

  function t(key: Key, vars?: Record<string, string | number>) {
    let text = dict[lang][key];
    for (const [name, value] of Object.entries(vars ?? {})) {
      text = text.replace(`{${name}}`, () => String(value));
    }
    return text;
  }

  return {
    lang,
    setLang,
    t,
    dir: (lang === "ar" ? "rtl" : "ltr") as "rtl" | "ltr",
    locale: locales[lang],
  };
}

export function LangSwitcher({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  const options: [Lang, string][] = [
    ["fr", "FR"],
    ["ar", "العربية"],
    ["en", "EN"],
  ];
  return (
    <div className="flex gap-1" dir="ltr">
      {options.map(([code, label]) => (
        <button
          key={code}
          onClick={() => setLang(code)}
          className={`rounded px-3 py-1 text-sm ${lang === code ? "bg-white text-black" : "border border-gray-600"
            }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}