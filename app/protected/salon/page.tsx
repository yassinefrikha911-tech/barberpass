"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Shell from "@/lib/shell";

type Shop = { id: string; name: string; slug: string };
type Profile = {
  description: string;
  phone: string;
  whatsapp: string;
  address: string;
  maps_url: string;
  hours: string;
};
type Service = { id: string; name: string; minutes: number | null; price: number | null };
type Photo = { id: string; path: string; caption: string };
type Note = { ok: boolean; text: string } | null;

const emptyProfile: Profile = {
  description: "",
  phone: "",
  whatsapp: "",
  address: "",
  maps_url: "",
  hours: "",
};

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
  const [loading, setLoading] = useState(true);
  const [shop, setShop] = useState<Shop | null>(null);
  const [p, setP] = useState<Profile>(emptyProfile);
  const [slug, setSlug] = useState("");
  const [services, setServices] = useState<Service[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [note, setNote] = useState<Note>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const say = (ok: boolean, text: string) => setNote({ ok, text });

  const load = useCallback(async () => {
    const { data: s } = await supabase.from("shops").select("id, name, slug").maybeSingle();
    setShop(s as Shop | null);
    if (s) {
      setSlug((prev) => (prev === "" ? s.slug : prev));
      const { data: pr } = await supabase
        .from("shop_profiles")
        .select("description, phone, whatsapp, address, maps_url, hours")
        .eq("shop_id", s.id)
        .maybeSingle();
      if (pr) setP(pr as Profile);
      const { data: sv } = await supabase
        .from("shop_services")
        .select("id, name, minutes, price")
        .eq("shop_id", s.id)
        .order("position")
        .order("name");
      setServices((sv as Service[]) ?? []);
      const { data: ph } = await supabase
        .from("shop_photos")
        .select("id, path, caption")
        .eq("shop_id", s.id)
        .order("position")
        .order("created_at");
      setPhotos((ph as Photo[]) ?? []);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  async function saveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!shop) return;
    const maps = p.maps_url.trim();
    if (maps && !/^https:\/\//i.test(maps)) {
      return say(false, "Le lien Google Maps doit commencer par https://");
    }
    const { error } = await supabase.from("shop_profiles").upsert(
      {
        shop_id: shop.id,
        description: p.description.trim(),
        phone: p.phone.trim(),
        whatsapp: p.whatsapp.replace(/\D/g, ""),
        address: p.address.trim(),
        maps_url: maps,
        hours: p.hours.trim(),
      },
      { onConflict: "shop_id" }
    );
    if (error) return say(false, "Erreur. Réessayez.");
    say(true, "Enregistré · تم الحفظ");
    load();
  }

  async function saveSlug(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!shop) return;
    const v = slug.trim().toLowerCase();
    if (!/^[a-z0-9-]{3,40}$/.test(v)) {
      return say(false, "3 à 40 caractères : lettres minuscules, chiffres et tirets.");
    }
    if (v === shop.slug) return;
    if (
      !window.confirm(
        "Attention : l'ancien lien et l'ancien QR code ne fonctionneront plus. Continuer ?"
      )
    )
      return;
    const { error } = await supabase.from("shops").update({ slug: v }).eq("id", shop.id);
    if (error) {
      return say(false, error.code === "23505" ? "Ce nom est déjà pris." : "Erreur. Réessayez.");
    }
    say(true, "Lien modifié · تم تغيير الرابط");
    load();
  }

  async function addService(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!shop) return;
    const form = e.currentTarget;
    const f = new FormData(form);
    const name = String(f.get("name")).trim();
    const minRaw = String(f.get("minutes")).trim();
    const priceRaw = String(f.get("price")).trim().replace(",", ".");
    const minutes = minRaw ? parseInt(minRaw, 10) : null;
    const price = priceRaw ? Number(priceRaw) : null;
    if (!name) return say(false, "Entrez le nom du service.");
    if (
      (minutes !== null && (!Number.isInteger(minutes) || minutes < 1 || minutes > 600)) ||
      (price !== null && (!Number.isFinite(price) || price < 0 || price > 100000))
    ) {
      return say(false, "Durée ou prix invalide.");
    }
    const { error } = await supabase.from("shop_services").insert({
      shop_id: shop.id,
      name,
      minutes,
      price,
      position: services.length,
    });
    if (error) return say(false, "Erreur. Réessayez.");
    form.reset();
    say(true, "Service ajouté · تمت إضافة الخدمة");
    load();
  }

  async function removeService(id: string) {
    if (!window.confirm("Supprimer ce service ?")) return;
    const { error } = await supabase.from("shop_services").delete().eq("id", id);
    if (error) return say(false, "Erreur. Réessayez.");
    load();
  }

  async function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!shop) return;
    const form = e.currentTarget;
    const f = new FormData(form);
    const file = f.get("photo");
    if (!(file instanceof File) || file.size === 0) return say(false, "Choisissez une photo.");
    setBusy(true);
    try {
      const blob = await shrink(file);
      const path = `${shop.id}/${crypto.randomUUID()}.jpg`;
      const up = await supabase.storage
        .from("salon-images")
        .upload(path, blob, { contentType: "image/jpeg" });
      if (up.error) throw up.error;
      const { error } = await supabase.from("shop_photos").insert({
        shop_id: shop.id,
        path,
        caption: String(f.get("caption")).trim(),
        position: photos.length,
      });
      if (error) {
        await supabase.storage.from("salon-images").remove([path]);
        throw error;
      }
      form.reset();
      say(true, "Photo ajoutée · تمت إضافة الصورة");
      await load();
    } catch {
      say(false, "Échec de l'envoi de la photo.");
    }
    setBusy(false);
  }

  async function removePhoto(ph: Photo) {
    if (!window.confirm("Supprimer cette photo ?")) return;
    const { error } = await supabase.from("shop_photos").delete().eq("id", ph.id);
    if (error) return say(false, "Erreur. Réessayez.");
    await supabase.storage.from("salon-images").remove([ph.path]);
    load();
  }

  if (loading) return <p>Chargement...</p>;
  if (!shop) {
    return (
      <p>
        Créez d&apos;abord votre salon dans le <a className="underline" href="/protected/dashboard">tableau de bord</a>.
      </p>
    );
  }

  const base = process.env.NEXT_PUBLIC_SITE_URL ?? window.location.origin;
  const link = `${base}/salon/${shop.slug}`;
  const input = "w-full rounded px-3 py-3";
  const button = "rounded bg-white px-4 py-3 font-medium text-black";
  const box = "flex flex-col gap-3 rounded-lg border border-gray-700 p-4";

  const field = (key: keyof Profile, label: string, placeholder: string) => (
    <label className="flex flex-col gap-1">
      <span className="text-sm text-gray-400">{label}</span>
      <input
        value={p[key]}
        onChange={(e) => setP({ ...p, [key]: e.target.value })}
        placeholder={placeholder}
        className={input}
      />
    </label>
  );

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Ma page salon · صفحة الصالون</h1>

      {note && (
        <p
          className={`rounded p-3 ${
            note.ok ? "bg-green-900 text-green-200" : "bg-red-900 text-red-200"
          }`}
        >
          {note.text}
        </p>
      )}

      <div className={box}>
        <h2 className="text-lg font-semibold">Votre lien · رابطك</h2>
        <p dir="ltr" className="break-all font-medium">
          {link}
        </p>
        <div className="flex flex-wrap gap-2">
          <a className={button} href={`/salon/${shop.slug}`} target="_blank">
            Voir ma page
          </a>
          <button
            className={button}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(link);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              } catch {}
            }}
          >
            {copied ? "Copié" : "Copier le lien"}
          </button>
        </div>
        <p className="text-sm text-gray-400">
          Mettez ce lien dans la bio Instagram, le statut WhatsApp et la fiche Google Maps.
        </p>
        <form onSubmit={saveSlug} className="flex flex-col gap-2">
          <label className="text-sm text-gray-400">
            Nom court dans le lien (lettres minuscules, chiffres, tirets)
          </label>
          <div className="flex gap-2">
            <input
              dir="ltr"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className={input}
            />
            <button className={button}>Changer</button>
          </div>
        </form>
      </div>

      <form onSubmit={saveProfile} className={box}>
        <h2 className="text-lg font-semibold">Présentation et contact · التعريف والاتصال</h2>
        <label className="flex flex-col gap-1">
          <span className="text-sm text-gray-400">Description (600 caractères max)</span>
          <textarea
            value={p.description}
            onChange={(e) => setP({ ...p, description: e.target.value })}
            rows={4}
            maxLength={600}
            className={input}
          />
        </label>
        {field("phone", "Téléphone", "+216 22 000 000")}
        {field("whatsapp", "WhatsApp (chiffres, avec 216)", "21622000000")}
        {field("address", "Adresse", "Route de l'Aïn, Sfax")}
        {field("maps_url", "Lien Google Maps (https://...)", "https://maps.app.goo.gl/...")}
        {field("hours", "Horaires", "Lundi–Samedi · 9h–19h")}
        <p className="text-sm text-gray-400">Un champ vide est caché sur la page.</p>
        <button className={`${button} w-fit`}>Enregistrer</button>
      </form>

      <section className={box}>
        <h2 className="text-lg font-semibold">Services et prix · الخدمات والأسعار</h2>
        <form onSubmit={addService} className="flex flex-col gap-2 sm:flex-row">
          <input name="name" required maxLength={80} placeholder="Service (ex : Coupe simple)" className={input} />
          <input name="minutes" type="number" min={1} max={600} placeholder="Minutes" className={`${input} sm:w-28`} />
          <input name="price" inputMode="decimal" placeholder="Prix (TND)" className={`${input} sm:w-32`} />
          <button className={button}>Ajouter</button>
        </form>
        {services.length === 0 ? (
          <p className="text-gray-400">Aucun service pour l&apos;instant.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {services.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 rounded border border-gray-700 p-3">
                <span>
                  {s.name}
                  <span className="text-sm text-gray-400">
                    {s.minutes ? ` · ${s.minutes} min` : ""}
                    {s.price !== null ? ` · ${Number(s.price)} TND` : ""}
                  </span>
                </span>
                <button
                  onClick={() => removeService(s.id)}
                  className="rounded px-3 py-2 font-medium text-red-400"
                  style={{ border: "1px solid #cfd9d6" }}
                >
                  Supprimer
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={box}>
        <h2 className="text-lg font-semibold">Photos du salon · صور الصالون</h2>
        <form onSubmit={upload} className="flex flex-col gap-2">
          <input name="photo" type="file" accept="image/*" required className={input} />
          <input name="caption" maxLength={120} placeholder="Légende (facultatif)" className={input} />
          <button disabled={busy} className={`${button} w-fit disabled:opacity-60`}>
            {busy ? "Envoi..." : "Ajouter la photo"}
          </button>
        </form>
        {photos.length > 0 && (
          <ul className="grid gap-3 sm:grid-cols-2">
            {photos.map((ph) => (
              <li key={ph.id} className="flex flex-col gap-2 rounded border border-gray-700 p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={supabase.storage.from("salon-images").getPublicUrl(ph.path).data.publicUrl}
                  alt={ph.caption}
                  className="h-40 w-full rounded object-cover"
                />
                <p className="text-sm text-gray-400">{ph.caption}</p>
                <button
                  onClick={() => removePhoto(ph)}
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

export default function SalonEditPage() {
  return (
    <Shell staff>
      <Editor />
    </Shell>
  );
}