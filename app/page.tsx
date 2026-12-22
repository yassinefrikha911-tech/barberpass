import Link from "next/link";
import { Bebas_Neue } from "next/font/google";
import RequestForm from "./home-request-form";
import Gallery from "./home-gallery";

export const metadata = { title: "BarberPass" };

const bebas = Bebas_Neue({ weight: "400", subsets: ["latin"] });

// ✏️ Edit these lines with your own details. Empty lines are hidden on the page.
const CONTACT = {
  phone: "", // e.g. "+216 22 000 000"
  whatsapp: "", // digits only, e.g. "21622000000"
  city: "", // e.g. "Votre ville, Tunisie"
  mapsUrl: "", // a Google Maps link
  hours: "", // e.g. "Lundi–Samedi · 9h–18h"
};

const features = [
  {
    fr: "Carte de fidélité digitale",
    ar: "بطاقة وفاء رقمية",
    frText: "Vos clients scannent un code QR et suivent leurs visites sur leur téléphone.",
    arText: "يمسح الحرفاء الرمز ويتابعون زياراتهم من هواتفهم.",
  },
  {
    fr: "Inscription en 10 secondes",
    ar: "تسجيل في 10 ثوانٍ",
    frText: "Le client crée sa carte tout seul avec son nom et son numéro. Pas d'application à installer.",
    arText: "ينشئ الحريف بطاقته بنفسه باسمه ورقمه. لا حاجة لتثبيت تطبيق.",
  },
  {
    fr: "Récompenses automatiques",
    ar: "مكافآت تلقائية",
    frText: "Après le nombre de visites que vous choisissez, la coupe offerte est prête, sans calcul.",
    arText: "بعد عدد الزيارات الذي تختاره، تصبح الحلاقة المجانية جاهزة دون حساب.",
  },
  {
    fr: "Rappels sur WhatsApp",
    ar: "تذكير عبر واتساب",
    frText: "Relancez en un clic les clients qui ne sont pas revenus depuis un moment.",
    arText: "ذكّر بنقرة واحدة الحرفاء الذين لم يعودوا منذ فترة.",
  },
];

const plans = [
  {
    name: "Gratuit",
    price: "0",
    soon: false,
    fr: ["Jusqu'à 30 clients", "Carte de fidélité et code QR", "Visites et récompenses"],
    ar: ["حتى 30 حريفًا", "بطاقة وفاء ورمز QR", "الزيارات والمكافآت"],
  },
  {
    name: "Basique",
    price: "19",
    soon: false,
    fr: ["Clients illimités", "Rappels WhatsApp", "Affiche à imprimer"],
    ar: ["عدد غير محدود من الحرفاء", "تذكير عبر واتساب", "ملصق للطباعة"],
  },
  {
    name: "Premium",
    price: "39",
    soon: true,
    fr: ["Demandes de rendez-vous", "Plusieurs coiffeurs", "Statistiques"],
    ar: ["طلبات المواعيد", "عدة حلاقين", "إحصائيات"],
  },
];

const POLE =
  "repeating-linear-gradient(45deg,#c8342b 0 14px,#ffffff 14px 28px,#2b4a7a 28px 42px)";

export default function Home() {
  const hasContact = Object.values(CONTACT).some(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 overflow-auto"
      style={{
        background: "#fff",
        color: "#14201d",
        fontFamily: "system-ui, 'Segoe UI', sans-serif",
        scrollBehavior: "smooth",
      }}
    >
      <header
        className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-3"
        style={{ background: "#0f3d3a", color: "#fff" }}
      >
        <span className={bebas.className} style={{ fontSize: 28, letterSpacing: "0.08em" }}>
          BARBERPASS
        </span>
        <nav className="hidden items-center gap-6 text-sm sm:flex">
          <a href="#fonctionnalites">Fonctionnalités</a>
          <a href="#tarifs">Tarifs</a>
          <a href="#essai">Essai gratuit</a>
        </nav>
        <Link
          href="/protected/dashboard"
          className="rounded-xl border border-white/70 px-4 py-2 text-sm font-semibold"
        >
          Espace salon · دخول
        </Link>
      </header>

      <section style={{ background: "#0f3d3a", color: "#fff" }} className="px-5 pb-16 pt-12">
        <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-2">
          <div className="flex flex-col gap-5">
            <p style={{ letterSpacing: "0.25em", fontSize: 13, color: "#5eead4" }}>
              POUR LES SALONS DE COIFFURE · لصالونات الحلاقة
            </p>
            <h1
              className={bebas.className}
              style={{ fontSize: 72, lineHeight: 1, letterSpacing: "0.03em" }}
            >
              Fidélisez vos clients, simplement.
            </h1>
            <p dir="rtl" className="text-2xl font-bold">
              اجعل حرفاءك أوفياء، ببساطة.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#essai"
                className="rounded-xl px-6 py-3 font-bold text-[#14201d]"
                style={{ background: "#f59e0b" }}
              >
                Essayer gratuitement · جرّب مجانًا
              </a>
              <a
                href="#fonctionnalites"
                className="rounded-xl border border-white/70 px-6 py-3 font-semibold"
              >
                Découvrir · اكتشف
              </a>
            </div>
          </div>

          <div aria-hidden="true" className="mx-auto w-full max-w-xs">
            <div className="overflow-hidden rounded-3xl bg-white text-[#14201d] shadow-2xl">
              <div style={{ background: "#0f766e", color: "#fff", padding: "14px 20px" }}>
                <p style={{ fontSize: 10, letterSpacing: "0.2em" }}>CARTE DE FIDÉLITÉ</p>
                <p className={bebas.className} style={{ fontSize: 28, letterSpacing: "0.06em" }}>
                  VOTRE SALON
                </p>
              </div>
              <div className="px-5 py-4 text-center">
                <p
                  className={bebas.className}
                  style={{ fontSize: 96, lineHeight: 1, color: "#0f766e" }}
                >
                  7<span style={{ fontSize: 36, color: "#55615e" }}>/10</span>
                </p>
                <div className="mt-2 flex flex-wrap justify-center gap-1.5" dir="ltr">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <span
                      key={i}
                      className="flex h-6 w-6 items-center justify-center rounded-full text-xs"
                      style={
                        i < 7
                          ? { background: "#0f766e", color: "#fff" }
                          : { border: "2px dashed #9db3af" }
                      }
                    >
                      {i < 7 ? "✓" : ""}
                    </span>
                  ))}
                </div>
                <p className="mt-3 text-sm text-[#55615e]">Encore 3 visites avant la coupe offerte</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div style={{ height: 10, background: POLE }} />

      <section id="fonctionnalites" className="px-5 py-14">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl font-extrabold">
            Tout pour faire revenir vos clients · كل ما يعيد حرفاءك
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {features.map((f) => (
              <div key={f.fr} className="rounded-2xl bg-[#f2f5f4] p-6">
                <h3 className="text-lg font-bold">{f.fr}</h3>
                <p className="text-[#55615e]">{f.frText}</p>
                <h3 dir="rtl" className="mt-3 text-lg font-bold">
                  {f.ar}
                </h3>
                <p dir="rtl" className="text-[#55615e]">
                  {f.arText}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Gallery />

      <section id="tarifs" className="px-5 py-14">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl font-extrabold">Tarifs · الأسعار</h2>
          <p className="mt-2 text-[#55615e]">
            Prix indicatifs en dinars par mois. Gratuit pendant la période de lancement.
            <span dir="rtl"> الأسعار تقديرية بالدينار شهريًا، والخدمة مجانية خلال فترة الإطلاق.</span>
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {plans.map((p) => (
              <div
                key={p.name}
                className="flex flex-col gap-3 rounded-3xl border-2 border-[#cfd9d6] bg-white p-6"
              >
                <div className="flex items-start justify-between">
                  <h3 className={bebas.className} style={{ fontSize: 32, letterSpacing: "0.05em" }}>
                    {p.name.toUpperCase()}
                  </h3>
                  {p.soon && (
                    <span className="rounded-full bg-[#fef3c7] px-3 py-1 text-xs font-bold text-[#92600a]">
                      Bientôt · قريبًا
                    </span>
                  )}
                </div>
                <p>
                  <span
                    className={bebas.className}
                    style={{ fontSize: 56, lineHeight: 1, color: "#0f766e" }}
                  >
                    {p.price}
                  </span>{" "}
                  <span className="text-[#55615e]">TND / mois</span>
                </p>
                <ul className="flex flex-col gap-1 text-[#14201d]">
                  {p.fr.map((x) => (
                    <li key={x}>✓ {x}</li>
                  ))}
                </ul>
                <ul dir="rtl" className="flex flex-col gap-1 text-[#55615e]">
                  {p.ar.map((x) => (
                    <li key={x}>✓ {x}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div style={{ height: 10, background: POLE }} />

      <section id="essai" className="px-5 py-14" style={{ background: "#eaf4f2" }}>
        <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-2">
          <div className="flex flex-col gap-4">
            <h2 className="text-3xl font-extrabold">Demandez votre essai gratuit</h2>
            <p dir="rtl" className="text-2xl font-extrabold">
              اطلب تجربتك المجانية
            </p>
            <p className="text-[#55615e]">
              Laissez vos coordonnées. Nous vous aidons à configurer votre salon et à imprimer votre
              affiche.
            </p>
            <p dir="rtl" className="text-[#55615e]">
              اترك بياناتك وسنساعدك على إعداد صالونك وطباعة الملصق.
            </p>
          </div>
          <RequestForm />
        </div>
      </section>

      {hasContact && (
        <section id="contact" className="px-5 py-14">
          <div className="mx-auto flex max-w-5xl flex-col gap-3">
            <h2 className="text-3xl font-extrabold">Contact · اتصل بنا</h2>
            {CONTACT.hours && <p>🕒 {CONTACT.hours}</p>}
            {CONTACT.city && <p>📍 {CONTACT.city}</p>}
            {CONTACT.phone && (
              <p dir="ltr">
                ☎{" "}
                <a className="underline" href={`tel:${CONTACT.phone.replace(/\s/g, "")}`}>
                  {CONTACT.phone}
                </a>
              </p>
            )}
            <div className="flex flex-wrap gap-3 pt-2">
              {CONTACT.whatsapp && (
                <a
                  href={`https://wa.me/${CONTACT.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl px-5 py-3 font-bold text-white"
                  style={{ background: "#0f766e" }}
                >
                  WhatsApp
                </a>
              )}
              {CONTACT.mapsUrl && (
                <a
                  href={CONTACT.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border-2 border-[#0f766e] px-5 py-3 font-bold text-[#0f766e]"
                >
                  Google Maps →
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      <footer
        className="px-5 py-10 text-center text-sm"
        style={{ background: "#0f3d3a", color: "#cfe3df" }}
      >
        <p>Vous êtes client ? Scannez le code QR affiché dans votre salon pour voir votre carte.</p>
        <p dir="rtl" className="mt-1">
          أنت حريف؟ امسح الرمز الموجود في الصالون لعرض بطاقتك.
        </p>
        <p className="mt-4">© 2026 BarberPass</p>
      </footer>
    </div>
  );
}