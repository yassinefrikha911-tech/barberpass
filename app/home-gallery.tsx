"use client";

import { useState } from "react";

const items = [
  { src: "/gallery/card.png", fr: "La carte du client", ar: "بطاقة الحريف" },
  { src: "/gallery/dashboard.png", fr: "Le tableau de bord du coiffeur", ar: "لوحة تحكم الحلاق" },
  { src: "/gallery/poster.png", fr: "L'affiche à imprimer", ar: "الملصق للطباعة" },
];

export default function Gallery() {
  const [failed, setFailed] = useState<string[]>([]);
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
                alt={i.fr}
                loading="lazy"
                onError={() => setFailed((f) => [...f, i.src])}
                className="w-full rounded-2xl bg-white object-cover shadow"
              />
              <figcaption className="text-center text-sm text-[#55615e]">
                {i.fr} · <span dir="rtl">{i.ar}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}