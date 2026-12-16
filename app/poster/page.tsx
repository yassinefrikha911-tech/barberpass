"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { createClient } from "@/lib/supabase/client";

type Shop = { name: string; slug: string; visits_for_reward: number };

export default function PosterPage() {
  const [supabase] = useState(() => createClient());
  const [shop, setShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("shops")
      .select("name, slug, visits_for_reward")
      .maybeSingle()
      .then(({ data }) => {
        setShop(data);
        setLoading(false);
      });
  }, [supabase]);

  if (loading) return <p className="p-6">...</p>;
  if (!shop) return <p className="p-6">Create your shop from the dashboard first.</p>;

  const url = `${(process.env.NEXT_PUBLIC_SITE_URL ?? window.location.origin)}/s/${shop.slug}`;
  const isLocal = window.location.hostname === "localhost";

  return (
    <main className="min-h-screen bg-white text-black">
      <style>{`
        @media print {
          body { background: white !important; }
          .no-print { display: none !important; }
        }
        @page { margin: 12mm; }
      `}</style>

      <div className="no-print flex flex-col gap-3 bg-gray-100 p-4">
        {isLocal && (
          <p className="rounded bg-amber-200 p-3 text-amber-900">
            ⚠ Vous êtes sur localhost : ce QR code ne fonctionnera pas sur un téléphone. Ouvrez
            cette page depuis votre site en ligne avant d&apos;imprimer.
          </p>
        )}
        <button
          onClick={() => window.print()}
          className="w-fit rounded bg-black px-5 py-3 font-medium text-white"
        >
          Imprimer / طباعة / Print
        </button>
      </div>

      <section className="mx-auto flex max-w-xl flex-col items-center gap-6 px-6 py-10 text-center">
        <h1 className="text-5xl font-extrabold text-[#0f766e]">{shop.name}</h1>

        <p className="text-2xl font-semibold">Scannez pour voir votre carte de fidélité</p>
        <p dir="rtl" className="text-2xl font-semibold">
          امسح الرمز لعرض بطاقة الوفاء
        </p>

        <div className="rounded-xl border-4 border-[#0f766e] bg-white p-4">
          <QRCodeSVG
            value={url}
            size={300}
            level="H"
            fgColor="#0f3d3a"
            bgColor="#ffffff"
            marginSize={2}
            imageSettings={{
              src:
                "data:image/svg+xml;utf8," +
                encodeURIComponent(
                  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="#0f766e"/><text x="50" y="68" font-size="60" font-weight="700" text-anchor="middle" fill="#fff" font-family="Arial">B</text></svg>'
                ),
              height: 56,
              width: 56,
              excavate: true,
            }}
          />        </div>

        <p className="text-lg">Entrez votre numéro de téléphone et suivez vos visites</p>
        <p dir="rtl" className="text-lg">
          أدخل رقم هاتفك وتابع زياراتك
        </p>

        <div className="rounded-xl border-4 border-[#0f766e] px-6 py-3 text-xl font-bold">
          <p>Après {shop.visits_for_reward} visites : une récompense !</p>
          <p dir="rtl">بعد {shop.visits_for_reward} زيارات: مكافأة!</p>
        </div>

        <div className="text-center">
          <p className="text-base">Pas de scan ? Tapez cette adresse · أو اكتب هذا العنوان</p>
          <p dir="ltr" className="break-all text-2xl font-bold">
            {url.replace(/^https?:\/\//, "")}
          </p>
        </div>
      </section>
    </main>
  );
}