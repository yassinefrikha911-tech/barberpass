"use client";

import { useEffect, useState } from "react";
import { Bebas_Neue } from "next/font/google";
import { createClient } from "@/lib/supabase/client";

const bebas = Bebas_Neue({ weight: "400", subsets: ["latin"] });

type Salon = {
  name: string;
  slug: string;
  description: string;
  phone: string;
  whatsapp: string;
  address: string;
  maps_url: string;
  hours: string;
  services: { name: string; minutes: number | null; price: number | null }[];
  photos: { path: string; caption: string }[];
};

export default function SalonView({ slug }: { slug: string }) {
  const [supabase] = useState(() => createClient());
  const [salon, setSalon] = useState<Salon | null>(null);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState<string[]>([]);

  useEffect(() => {
    supabase.rpc("get_salon_page", { p_slug: slug }).then(({ data }) => {
      const s = (data as Salon | null) ?? null;
      setSalon(s);
      if (s) document.title = s.name;
      setDone(true);
    });
  }, [supabase, slug]);

  const frame = (children: React.ReactNode) => (
    <div
      className="fixed inset-0 z-50 overflow-auto"
      style={{
        background: "#fff",
        color: "#14201d",
        fontFamily: "system-ui, 'Segoe UI', sans-serif",
      }}
    >
      {children}
    </div>
  );

  if (!done) return frame(<p className="p-6">...</p>);
  if (!salon) return frame(<p className="p-6">Salon introuvable · الصالون غير موجود</p>);

  const maps = /^https:\/\//i.test(salon.maps_url) ? salon.maps_url : "";
  const wa = salon.whatsapp.replace(/\D/g, "");
  const photos = salon.photos.filter((p) => !failed.includes(p.path));
  const pill = "rounded-xl px-5 py-3 font-bold";

  return frame(
    <>
      <section style={{ background: "#0f3d3a", color: "#fff" }} className="px-5 pb-12 pt-14">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 text-center">
          <p style={{ letterSpacing: "0.3em", fontSize: 12, color: "#5eead4" }}>
            SALON DE COIFFURE · صالون حلاقة
          </p>
          <h1
            className={bebas.className}
            style={{ fontSize: 68, lineHeight: 1, letterSpacing: "0.05em" }}
          >
            {salon.name.toUpperCase()}
          </h1>
          {salon.description && (
            <p style={{ maxWidth: 520, color: "#cfe3df", whiteSpace: "pre-line" }}>
              {salon.description}
            </p>
          )}
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <a
              href={`/s/${salon.slug}`}
              className={pill}
              style={{ background: "#f59e0b", color: "#14201d" }}
            >
              Ma carte fidélité · بطاقتي
            </a>
            {wa && (
              <a
                href={`https://wa.me/${wa}`}
                target="_blank"
                rel="noopener noreferrer"
                className={pill}
                style={{ border: "2px solid #fff", color: "#fff" }}
              >
                WhatsApp
              </a>
            )}
            {salon.phone && (
              <a
                href={`tel:${salon.phone.replace(/\s/g, "")}`}
                className={pill}
                style={{ border: "2px solid #fff", color: "#fff" }}
              >
                Appeler · اتصل
              </a>
            )}
          </div>
        </div>
      </section>

      <div
        style={{
          height: 10,
          background:
            "repeating-linear-gradient(45deg,#c8342b 0 14px,#fff 14px 28px,#2b4a7a 28px 42px)",
        }}
      />

      {salon.services.length > 0 && (
        <section className="px-5 py-12">
          <div className="mx-auto max-w-3xl">
            <h2 className={bebas.className} style={{ fontSize: 40, letterSpacing: "0.05em" }}>
              SERVICES · الخدمات
            </h2>
            <ul className="mt-5 flex flex-col">
              {salon.services.map((s, i) => (
                <li
                  key={i}
                  className="flex items-baseline justify-between gap-4 py-3"
                  style={{ borderBottom: "2px dashed #cfd9d6" }}
                >
                  <span className="text-lg font-semibold">
                    {s.name}
                    {s.minutes ? (
                      <span className="text-sm font-normal text-[#55615e]"> · {s.minutes} min</span>
                    ) : null}
                  </span>
                  {s.price !== null && (
                    <span
                      className={bebas.className}
                      dir="ltr"
                      style={{ fontSize: 30, color: "#0f766e", whiteSpace: "nowrap" }}
                    >
                      {Number(s.price)} TND
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {photos.length > 0 && (
        <section className="px-5 py-12" style={{ background: "#f2f5f4" }}>
          <div className="mx-auto max-w-3xl">
            <h2 className={bebas.className} style={{ fontSize: 40, letterSpacing: "0.05em" }}>
              LE SALON · الصالون
            </h2>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {photos.map((p) => (
                <figure key={p.path} className="flex flex-col gap-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={supabase.storage.from("salon-images").getPublicUrl(p.path).data.publicUrl}
                    alt={p.caption || salon.name}
                    loading="lazy"
                    onError={() => setFailed((f) => [...f, p.path])}
                    className="aspect-square w-full rounded-2xl object-cover"
                  />
                  {p.caption && (
                    <figcaption className="text-center text-sm text-[#55615e]">
                      {p.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {(salon.address || salon.hours || maps) && (
        <section className="px-5 py-12">
          <div className="mx-auto flex max-w-3xl flex-col gap-2">
            <h2 className={bebas.className} style={{ fontSize: 40, letterSpacing: "0.05em" }}>
              INFOS PRATIQUES · معلومات
            </h2>
            {salon.hours && (
              <p>
                <b>Horaires · </b>
                {salon.hours}
              </p>
            )}
            {salon.address && (
              <p>
                <b>Adresse · </b>
                {salon.address}
              </p>
            )}
            {maps && (
              <a
                href={maps}
                target="_blank"
                rel="noopener noreferrer"
                className={`${pill} mt-2 w-fit`}
                style={{ border: "2px solid #0f766e", color: "#0f766e" }}
              >
                Google Maps →
              </a>
            )}
          </div>
        </section>
      )}

      <footer
        className="px-5 py-8 text-center text-sm"
        style={{ background: "#0f3d3a", color: "#cfe3df" }}
      >
        Carte de fidélité par BarberPass
      </footer>
    </>
  );
}