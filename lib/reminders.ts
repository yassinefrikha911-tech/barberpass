import type { Lang } from "./i18n";

const fr = {
  title: "Rappels de coupe",
  intro: "Clients qui ne sont pas revenus depuis {d} jours ou plus.",
  daysLabel: "Rappeler après (jours)",
  save: "Enregistrer",
  saved: "Enregistré",
  invalid: "Entrez un nombre entre 1 et 365.",
  error: "Une erreur est survenue. Réessayez.",
  msgLang: "Langue du message",
  none: "Personne à relancer pour le moment. 👍",
  count: "{n} client(s) à relancer",
  daysAgo: "Dernière visite il y a {n} jours",
  reminded: "Rappel envoyé le {d}",
  send: "Envoyer sur WhatsApp",
  sendAgain: "Renvoyer",
  hint: "WhatsApp s'ouvre avec le message déjà écrit. Vous pouvez le modifier avant d'envoyer.",
};

type RKey = keyof typeof fr;

const ar: Record<RKey, string> = {
  title: "تذكير الحرفاء بالحلاقة",
  intro: "الحرفاء الذين لم يعودوا منذ {d} يومًا أو أكثر.",
  daysLabel: "التذكير بعد (أيام)",
  save: "حفظ",
  saved: "تم الحفظ",
  invalid: "أدخل عددًا بين 1 و 365.",
  error: "حدث خطأ. حاول مرة أخرى.",
  msgLang: "لغة الرسالة",
  none: "لا أحد يحتاج تذكيرًا الآن. 👍",
  count: "عدد الحرفاء للتذكير: {n}",
  daysAgo: "آخر زيارة منذ {n} يومًا",
  reminded: "تم إرسال تذكير بتاريخ {d}",
  send: "إرسال عبر واتساب",
  sendAgain: "إرسال مرة أخرى",
  hint: "يفتح واتساب والرسالة جاهزة. يمكنك تعديلها قبل الإرسال.",
};

const en: Record<RKey, string> = {
  title: "Haircut reminders",
  intro: "Customers who haven't been back for {d} days or more.",
  daysLabel: "Remind after (days)",
  save: "Save",
  saved: "Saved",
  invalid: "Enter a number between 1 and 365.",
  error: "Something went wrong. Please try again.",
  msgLang: "Message language",
  none: "Nobody to remind right now. 👍",
  count: "{n} customer(s) to remind",
  daysAgo: "Last visit {n} days ago",
  reminded: "Reminded on {d}",
  send: "Send on WhatsApp",
  sendAgain: "Send again",
  hint: "WhatsApp opens with the message already written. You can edit it before sending.",
};

const dict: Record<Lang, Record<RKey, string>> = { fr, ar, en };

export function rt(lang: Lang, key: RKey, vars?: Record<string, string | number>) {
  let text = dict[lang][key];
  for (const [name, value] of Object.entries(vars ?? {})) {
    text = text.replace(`{${name}}`, () => String(value));
  }
  return text;
}

export function localeFor(lang: Lang) {
  return lang === "ar" ? "ar-TN" : lang === "en" ? "en-GB" : "fr-FR";
}

export function daysSince(iso: string) {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
}

// Tunisian numbers have 8 digits, so we add the country code 216.
// Numbers that already include a country code are left as they are.
function whatsappNumber(phone: string) {
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 8) d = "216" + d;
  return d;
}

export function reminderMessage(lang: Lang, fullName: string, shop: string, link: string) {
  const name = fullName.split(" ")[0];
  if (lang === "ar") {
    return `مرحبا ${name}! مرّ وقت طويل على آخر زيارة لك في ${shop}. يسعدنا استقبالك في أي وقت.\nبطاقة الوفاء الخاصة بك: ${link}`;
  }
  if (lang === "en") {
    return `Hi ${name}! It's been a while since your last visit at ${shop}. Drop by whenever you like, we'll be glad to see you.\nYour loyalty card: ${link}`;
  }
  return `Bonjour ${name} ! Ça fait un moment que nous ne vous avons pas vu chez ${shop}. Passez quand vous voulez, on vous attend.\nVotre carte de fidélité : ${link}`;
}

export function whatsappUrl(phone: string, message: string) {
  return `https://wa.me/${whatsappNumber(phone)}?text=${encodeURIComponent(message)}`;
}