"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type State = "idle" | "sending" | "done" | "error" | "invalid";

export default function RequestForm() {
  const [supabase] = useState(() => createClient());
  const [state, setState] = useState<State>("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    if (String(f.get("website"))) {
      setState("done");
      return;
    }
    const salon_name = String(f.get("salon")).trim();
    const owner_name = String(f.get("owner")).trim();
    const phone = String(f.get("phone")).trim();
    const city = String(f.get("city")).trim();
    const message = String(f.get("message")).trim();
    if (
      salon_name.length < 2 ||
      owner_name.length < 2 ||
      phone.replace(/\D/g, "").length < 8
    ) {
      setState("invalid");
      return;
    }
    setState("sending");
    const { error } = await supabase.from("salon_requests").insert({
      salon_name,
      owner_name,
      phone,
      city: city || null,
      message: message || null,
    });
    if (error) {
      setState("error");
      return;
    }
    form.reset();
    setState("done");
  }

  const field =
    "w-full rounded-xl border border-[#cfd9d6] bg-white px-4 py-3 text-[#14201d]";

  if (state === "done") {
    return (
      <div className="rounded-2xl bg-[#dcf3ee] p-6 text-[#0b4f49]">
        <p className="text-lg font-bold">Merci ! Nous vous contactons très vite.</p>
        <p dir="rtl" className="mt-1 text-lg font-bold">
          شكرًا! سنتصل بك قريبًا.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <input name="salon" required placeholder="Nom du salon · اسم الصالون" className={field} />
      <input name="owner" required placeholder="Votre nom · اسمك" className={field} />
      <input
        name="phone"
        type="tel"
        dir="ltr"
        required
        placeholder="Téléphone · رقم الهاتف"
        className={field}
      />
      <input name="city" placeholder="Ville · المدينة" className={field} />
      <textarea
        name="message"
        rows={3}
        maxLength={500}
        placeholder="Message (facultatif) · رسالة (اختياري)"
        className={field}
      />
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", opacity: 0 }}
      />
      <button
        disabled={state === "sending"}
        className="rounded-xl px-5 py-3 font-bold text-[#14201d] disabled:opacity-60"
        style={{ background: "#f59e0b" }}
      >
        {state === "sending"
          ? "..."
          : "Demander un essai gratuit · اطلب تجربة مجانية"}
      </button>
      {state === "invalid" && (
        <p className="text-[#b42318]">
          Vérifiez votre nom, le salon et un numéro de 8 chiffres minimum.
        </p>
      )}
      {state === "error" && (
        <p className="text-[#b42318]">Une erreur est survenue. Réessayez dans un moment.</p>
      )}
    </form>
  );
}