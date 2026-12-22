"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Item = { src: string; fr: string; ar: string };

const fallback: Item[] = [
  { src: "/gallery/card.png", fr: "La carte du client", ar: "بطاقة الحريف" },
  { src: "/gallery/dashboard.png", fr: "Le tableau de bord du coiffeur", ar: "لوحة تحكم الحلاق" },
  { src: "/gallery/poster.png", fr: "L'affiche à imprimer", ar: "الملصق للطباعة" },
];

export default function Gallery() {
  const [items, setItems] = useState<Item[]>(fallback);
  const [failed, setFailed] = useState<string[]>([]);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("site_gallery")
      .select("path, caption_fr, caption_ar")
      .order("position")
      .order("created_at")
      .then(({ data }) => {
        if (data && data.length > 0) {
          setItems(
            data.map((r: { path: string; caption_fr: string; caption_ar: string }) => ({
              src: supabase.storage.from("site-images").getPublicUrl(r.path).data.publicUrl,
              fr: r.caption_fr,
              ar: r.caption_ar,
            }))
          );
        }
      });
  }, []);

  const shown = items.filter((i) => !failed.includes(i.src));
  if (shown.length === 0) return null;

  return (
    <section id="apercu" className="bg-[#f2f5f4] px-5 py-14">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-3xl font-extrabold">Aperçu · لمحة</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {shown.map((i) => (
            <figure key={i.src} className="flex flex-col gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={i.src}
                alt={i.fr || "BarberPass"}
                loading="lazy"
                onError={() => setFailed((f) => [...f, i.src])}
                className="w-full rounded-2xl bg-white object-cover shadow"
              />
              {(i.fr || i.ar) && (
                <figcaption className="text-center text-sm text-[#55615e]">
                  {i.fr}
                  {i.fr && i.ar ? " · " : ""}
                  <span dir="rtl">{i.ar}</span>
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}