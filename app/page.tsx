import Link from "next/link";
import Shell from "@/lib/shell";

export const metadata = { title: "BarberPass" };

const features = [
  {
    fr: "Carte de fidélité digitale",
    ar: "بطاقة وفاء رقمية",
    frText: "Vos clients scannent un code QR et suivent leurs visites sur leur téléphone.",
    arText: "يمسح الحرفاء الرمز ويتابعون زياراتهم من هواتفهم.",
  },
  {
    fr: "Récompenses automatiques",
    ar: "مكافآت تلقائية",
    frText: "Après le nombre de visites que vous choisissez, la récompense est prête.",
    arText: "بعد عدد الزيارات الذي تختاره، تصبح المكافأة جاهزة.",
  },
  {
    fr: "Rappels de coupe",
    ar: "تذكير بموعد الحلاقة",
    frText: "Relancez les clients qui ne sont pas revenus, en un clic sur WhatsApp.",
    arText: "ذكّر الحرفاء الذين لم يعودوا بنقرة واحدة على واتساب.",
  },
];

export default function Home() {
  return (
    <Shell>
      <main className="flex flex-col gap-10 py-8">
        <section className="flex flex-col gap-4">
          <p className="text-lg font-bold text-[#0f766e]">BarberPass</p>
          <h1 className="text-4xl font-extrabold leading-tight">
            Fidélisez vos clients, simplement.
          </h1>
          <p dir="rtl" className="text-2xl font-bold">
            اجعل حرفاءك أوفياء، ببساطة.
          </p>
          <p className="text-[#55615e]">
            La carte de fidélité et les rappels pour les salons de coiffure.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/auth/login"
              className="rounded-xl bg-[#0f766e] px-6 py-3 font-semibold text-white"
            >
              Espace salon · دخول
            </Link>
            <Link
              href="/auth/sign-up"
              className="rounded-xl border border-[#0f766e] px-6 py-3 font-semibold text-[#0f766e]"
            >
              Créer un compte · حساب جديد
            </Link>
          </div>
        </section>

        <section className="flex flex-col gap-4">
          {features.map((f) => (
            <div key={f.fr} className="rounded-2xl bg-white p-5 shadow">
              <h2 className="text-lg font-bold">{f.fr}</h2>
              <p className="text-[#55615e]">{f.frText}</p>
              <h2 dir="rtl" className="mt-3 text-lg font-bold">
                {f.ar}
              </h2>
              <p dir="rtl" className="text-[#55615e]">
                {f.arText}
              </p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl bg-[#e4f2ef] p-5">
          <p className="font-semibold">Vous êtes client ?</p>
          <p>Scannez le code QR affiché dans votre salon pour voir votre carte.</p>
          <p dir="rtl" className="mt-2 font-semibold">
            أنت حريف؟ امسح الرمز الموجود في الصالون لعرض بطاقتك.
          </p>
        </section>
      </main>
    </Shell>
  );
}