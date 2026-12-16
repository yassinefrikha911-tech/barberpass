"use client";

import { useEffect, useState } from "react";
import { Bebas_Neue } from "next/font/google";
import { QRCodeSVG } from "qrcode.react";
import { createClient } from "@/lib/supabase/client";

const bebas = Bebas_Neue({ weight: "400", subsets: ["latin"] });

type Shop = { name: string; slug: string; visits_for_reward: number };

const LOGO =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="#0f766e"/><text x="50" y="68" font-size="60" font-weight="700" text-anchor="middle" fill="#fff" font-family="Arial">B</text></svg>'
  );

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

  const base = process.env.NEXT_PUBLIC_SITE_URL ?? window.location.origin;
  const url = `${base}/s/${shop.slug}`;
  const isLocal = url.includes("localhost");
  const n = shop.visits_for_reward;

  return (
    <main className="min-h-screen bg-white" style={{ color: "#14201d" }}>
      <style>{`
        @page { size: A4; margin: 10mm; }
        * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        @media print { .no-print { display: none !important; } }
      `}</style>

      <div className="no-print flex flex-col gap-3 bg-gray-100 p-4">
        {isLocal && (
          <p className="rounded bg-amber-200 p-3 text-amber-900">
            ⚠ Ce QR code pointe vers localhost et ne marchera pas sur un téléphone. Ouvrez cette
            page depuis votre site en ligne avant d&apos;imprimer.
          </p>
        )}
        <p className="text-sm text-gray-700">
          Astuce : dans la fenêtre d&apos;impression, activez « Graphiques d&apos;arrière-plan »
          pour garder les couleurs.
        </p>
        <button
          onClick={() => window.print()}
          className="w-fit rounded bg-black px-5 py-3 font-medium text-white"
        >
          Imprimer / طباعة / Print
        </button>
      </div>

      <section className="mx-auto my-6 w-full max-w-[520px] px-4">
        <div className="overflow-hidden rounded-3xl" style={{ background: "#eaf4f2" }}>
          <div
            style={{
              background: "#0f766e",
              color: "#fff",
              padding: "22px 28px",
              textAlign: "center",
            }}
          >
            <p style={{ fontSize: 13, letterSpacing: "0.25em" }}>
              CARTE DE FIDÉLITÉ · بطاقة الوفاء
            </p>
            <h1
              className={bebas.className}
              style={{ fontSize: 64, letterSpacing: "0.06em", lineHeight: 1.05 }}
            >
              {shop.name.toUpperCase()}
            </h1>
          </div>

          <div
            className="flex flex-col items-center gap-4"
            style={{ padding: "26px 28px 8px", textAlign: "center" }}
          >
            <p style={{ fontSize: 24, fontWeight: 700 }}>Scannez pour voir votre carte</p>
            <p dir="rtl" style={{ fontSize: 24, fontWeight: 700 }}>
              امسح الرمز لعرض بطاقتك
            </p>

            <div style={{ background: "#fff", padding: 14, borderRadius: 18 }}>
              <QRCodeSVG
                value={url}
                size={280}
                level="H"
                fgColor="#0f3d3a"
                bgColor="#ffffff"
                marginSize={2}
                imageSettings={{ src: LOGO, height: 56, width: 56, excavate: true }}
              />
            </div>
          </div>

          <div
            className="relative"
            style={{ borderTop: "3px dashed #9db3af", margin: "26px 0 0" }}
          >
            <span
              className="absolute"
              style={{
                top: -18,
                left: -18,
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: "#fff",
              }}
            />
            <span
              className="absolute"
              style={{
                top: -18,
                right: -18,
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: "#fff",
              }}
            />
          </div>

          <div
            className="flex flex-col items-center gap-3"
            style={{ padding: "22px 28px", textAlign: "center" }}
          >
            <p style={{ fontSize: 22, fontWeight: 700, color: "#0f766e" }}>
              Après {n} visites : une coupe offerte !
            </p>
            <p dir="rtl" style={{ fontSize: 22, fontWeight: 700, color: "#0f766e" }}>
              بعد {n} زيارات: حلاقة مجانية!
            </p>

            {n <= 20 && (
              <div className="flex flex-wrap justify-center gap-2" dir="ltr">
                {Array.from({ length: n }).map((_, i) => (
                  <span
                    key={i}
                    className="flex items-center justify-center rounded-full"
                    style={{
                      width: 30,
                      height: 30,
                      border: "2px dashed #0f766e",
                      color: "#0f766e",
                      fontSize: 15,
                      background: i === n - 1 ? "#fff" : "transparent",
                    }}
                  >
                    {i === n - 1 ? "★" : ""}
                  </span>
                ))}
              </div>
            )}

            <p style={{ fontSize: 14, color: "#3d4a47", marginTop: 6 }}>
              Pas de scan ? Tapez cette adresse · أو اكتب هذا العنوان
            </p>
            <p
              dir="ltr"
              className="break-all"
              style={{ fontSize: 22, fontWeight: 700, color: "#0f3d3a" }}
            >
              {url.replace(/^https?:\/\//, "")}
            </p>

            <div
              aria-hidden="true"
              style={{
                width: "100%",
                height: 34,
                marginTop: 6,
                background:
                  "repeating-linear-gradient(90deg,#0f3d3a 0 2px,#eaf4f2 2px 5px,#0f3d3a 5px 6px,#eaf4f2 6px 10px)",
              }}
            />
          </div>
        </div>
      </section>
    </main>
  );
}