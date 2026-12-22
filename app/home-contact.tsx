"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type S = { phone: string; whatsapp: string; city: string; maps_url: string; hours: string };

export default function Contact() {
  const [s, setS] = useState<S | null>(null);

  useEffect(() => {
    createClient()
      .from("site_settings")
      .select("phone, whatsapp, city, maps_url, hours")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }) => setS((data as S | null) ?? null));
  }, []);

  if (!s || !(s.phone || s.whatsapp || s.city || s.maps_url || s.hours)) return null;

  const maps = /^https:\/\//i.test(s.maps_url) ? s.maps_url : "";
  const wa = s.whatsapp.replace(/\D/g, "");

  return (
    <section id="contact" className="px-5 py-14">
      <div className="mx-auto flex max-w-5xl flex-col gap-3">
        <h2 className="text-3xl font-extrabold">Contact · اتصل بنا</h2>
        {s.hours && (
          <p>
            <b>Horaires · </b>
            {s.hours}
          </p>
        )}
        {s.city && (
          <p>
            <b>Adresse · </b>
            {s.city}
          </p>
        )}
        {s.phone && (
          <p dir="ltr">
            <b>Tél · </b>
            <a className="underline" href={`tel:${s.phone.replace(/\s/g, "")}`}>
              {s.phone}
            </a>
          </p>
        )}
        <div className="flex flex-wrap gap-3 pt-2">
          {wa && (
            <a
              href={`https://wa.me/${wa}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl px-5 py-3 font-bold text-white"
              style={{ background: "#0f766e" }}
            >
              WhatsApp
            </a>
          )}
          {maps && (
            <a
              href={maps}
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
  );
}