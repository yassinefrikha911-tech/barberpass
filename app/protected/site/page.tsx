"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Shell from "@/lib/shell";

type Settings = { phone: string; whatsapp: string; city: string; maps_url: string; hours: string };
type Photo = { id: string; path: string; caption_fr: string; caption_ar: string };
type Note = { ok: boolean; text: string } | null;

const empty: Settings = { phone: "", whatsapp: "", city: "", maps_url: "", hours: "" };

async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1400 / bmp.width);
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(bmp, 0, 0, w, h);
  return await new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("blob"))), "image/jpeg", 0.82)
  );
}

function Editor() {
  const [supabase] = useState(() => createClient());
  const [admin, setAdmin] = useState<boolean | null>(null);
  const [s, setS] = useState<Settings>(empty);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [note, setNote] = useState<Note>(null);
  const [busy, setBusy] = useState(false);

  const say = (ok: boolean, text: string) => setNote({ ok, text });

  const load = useCallback(async () => {
    const { data: isAdmin } = await supabase.rpc("is_site_admin");
    setAdmin(isAdmin === true);
    if (isAdmin !== true) return;
    const { data: st } = await supabase
      .from("site_settings")
      .select("phone, whatsapp, city, maps_url, hours")
      .eq("id", 1)
      .maybeSingle();
    if (st) setS(st as Settings);
    const { data: ph } = await supabase
      .from("site_gallery")
      .select("id, path, caption_fr, caption_ar")
      .order("position")
      .order("created_at");
    setPhotos((ph as Photo[]) ?? []);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  async function saveSettings(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const maps = s.maps_url.trim();
    if (maps && !/^https:\/\//i.test(maps)) {
      return say(false, "Le lien Google Maps doit commencer par https://");
    }
    const { error } = await supabase
      .from("site_settings")
      .update({
        phone: s.phone.trim(),
        whatsapp: s.whatsapp.replace(/\D/g, ""),
        city: s.city.trim(),
        maps_url: maps,
        hours: s.hours.trim(),
      })
      .eq("id", 1);
    if (error) return say(false, "Erreur. Réessayez.");
    say(true, "Enregistré");
    load();
  }

  async function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const file = f.get("photo");
    if (!(file instanceof File) || file.size === 0) return say(false, "Choisissez une photo.");
    setBusy(true);
    try {
      const blob = await shrink(file);
      const path = `${crypto.randomUUID()}.jpg`;
      const up = await supabase.storage
        .from("site-images")
        .upload(path, blob, { contentType: "image/jpeg" });
      if (up.error) throw up.error;
      const { error } = await supabase.from("site_gallery").insert({
        path,
        caption_fr: String(f.get("fr")).trim(),
        caption_ar: String(f.get("ar")).trim(),
        position: photos.length,
      });
      if (error) {
        await supabase.storage.from("site-images").remove([path]);
        throw error;
      }
      form.reset();
      say(true, "Photo ajoutée");
      await load();
    } catch {
      say(false, "Échec de l'envoi de la photo.");
    }
    setBusy(false);
  }

  async function remove(p: Photo) {
    if (!window.confirm("Supprimer cette photo ?")) return;
    const { error } = await supabase.from("site_gallery").delete().eq("id", p.id);
    if (error) return say(false, "Erreur. Réessayez.");
    await supabase.storage.from("site-images").remove([p.path]);
    say(true, "Photo supprimée");
    load();
  }

  const input = "w-full rounded px-3 py-3";
  const button = "rounded bg-white px-4 py-3 font-medium text-black";

  if (admin === null) return <p>Chargement...</p>;
  if (!admin) {
    return (
      <p>
        Accès réservé. Connectez-vous avec le compte propriétaire de BarberPass.
      </p>
    );
  }

  const field = (key: keyof Settings, label: string, placeholder: string) => (
    <label className="flex flex-col gap-1">
      <span className="text-sm text-gray-400">{label}</span>
      <input
        value={s[key]}
        onChange={(e) => setS({ ...s, [key]: e.target.value })}
        placeholder={placeholder}
        className={input}
      />
    </label>
  );

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-bold">Page d&apos;accueil BarberPass</h1>

      {note && (
        <p
          className={`rounded p-3 ${
            note.ok ? "bg-green-900 text-green-200" : "bg-red-900 text-red-200"
          }`}
        >
          {note.text}
        </p>
      )}

      <form onSubmit={saveSettings} className="flex flex-col gap-3 rounded-lg border border-gray-700 p-4">
        <h2 className="text-lg font-semibold">Coordonnées</h2>
        {field("phone", "Téléphone", "+216 22 000 000")}
        {field("whatsapp", "WhatsApp (chiffres, avec 216)", "21622000000")}
        {field("city", "Adresse ou ville", "Sfax, Tunisie")}
        {field("maps_url", "Lien Google Maps (https://...)", "https://maps.app.goo.gl/...")}
        {field("hours", "Horaires", "Lundi–Samedi · 9h–18h")}
        <p className="text-sm text-gray-400">
          Laissez un champ vide pour le cacher sur la page.
        </p>
        <button className={`${button} w-fit`}>Enregistrer</button>
      </form>

      <section className="flex flex-col gap-4 rounded-lg border border-gray-700 p-4">
        <h2 className="text-lg font-semibold">Photos de la galerie</h2>

        <form onSubmit={upload} className="flex flex-col gap-3">
          <input name="photo" type="file" accept="image/*" required className={input} />
          <input name="fr" maxLength={120} placeholder="Légende en français (facultatif)" className={input} />
          <input name="ar" dir="rtl" maxLength={120} placeholder="التعليق بالعربية (اختياري)" className={input} />
          <button disabled={busy} className={`${button} w-fit disabled:opacity-60`}>
            {busy ? "Envoi..." : "Ajouter la photo"}
          </button>
        </form>

        {photos.length === 0 ? (
          <p className="text-gray-400">
            Aucune photo. La page d&apos;accueil affiche les captures du dossier public en attendant.
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {photos.map((p) => (
              <li key={p.id} className="flex flex-col gap-2 rounded-lg border border-gray-700 p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={supabase.storage.from("site-images").getPublicUrl(p.path).data.publicUrl}
                  alt={p.caption_fr}
                  className="h-40 w-full rounded object-cover"
                />
                <p className="text-sm text-gray-400">
                  {p.caption_fr} {p.caption_ar && `· ${p.caption_ar}`}
                </p>
                <button
                  onClick={() => remove(p)}
                  className="w-fit rounded px-3 py-2 font-medium text-red-400"
                  style={{ border: "1px solid #cfd9d6" }}
                >
                  Supprimer
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function SitePage() {
  return (
    <Shell staff>
      <Editor />
    </Shell>
  );
}