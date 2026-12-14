"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { LangSwitcher, useLang } from "@/lib/i18n";
import Shell from "@/lib/shell";

type Card = {
  shop_name: string;
  customer_name: string;
  visit_count: number;
  redeemed_count: number;
  target: number;
};

function Card({ slug }: { slug: string }) {
  const { lang, setLang, t, dir } = useLang();
  const [supabase] = useState(() => createClient());
  const [shopName, setShopName] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [card, setCard] = useState<Card | null>(null);
  const [msg, setMsg] = useState<"" | "notFound" | "error">("");

  useEffect(() => {
    supabase.rpc("get_shop_name", { p_slug: slug }).then(({ data }) => {
      setShopName((data as string | null) ?? null);
      setChecked(true);
    });
  }, [supabase, slug]);

  async function lookup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const phone = String(new FormData(e.currentTarget).get("phone"));
    const { data, error } = await supabase.rpc("get_loyalty_card", {
      p_slug: slug,
      p_phone: phone,
    });
    if (error) {
      setMsg("error");
      return;
    }
    const row = (data as Card[])[0];
    if (!row) {
      setCard(null);
      setMsg("notFound");
      return;
    }
    setMsg("");
    setCard(row);
  }

  if (!checked) return <p className="p-6">{t("loading")}</p>;
  if (!shopName) return <p className="p-6">{t("shopNotFound")}</p>;

  const progress = card ? card.visit_count % card.target : 0;
  const available = card
    ? Math.max(0, Math.floor(card.visit_count / card.target) - card.redeemed_count)
    : 0;

  return (
    <main dir={dir} className="mx-auto flex min-h-screen max-w-sm flex-col gap-6 p-6">
      <LangSwitcher lang={lang} setLang={setLang} />
      <h1 className="text-3xl font-bold">{shopName}</h1>

      <form onSubmit={lookup} className="flex flex-col gap-3">
        <label className="text-sm text-gray-400">{t("cardPrompt")}</label>
        <input
          name="phone"
          type="tel"
          dir="ltr"
          required
          placeholder="58 123 456"
          className="rounded border border-gray-500 bg-transparent px-3 py-3"
        />
        <button className="rounded bg-white px-4 py-3 font-medium text-black">
          {t("showCard")}
        </button>
      </form>

      {msg === "notFound" && <p className="text-red-400">{t("notFoundCard")}</p>}
      {msg === "error" && <p className="text-red-400">{t("genericError")}</p>}

      {card && (
        <section className="flex flex-col gap-4 rounded-lg border border-gray-700 p-5">
          <p className="text-lg font-medium">{t("hello", { name: card.customer_name })}</p>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: card.target }).map((_, i) => (
              <div
                key={i}
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                  i < progress ? "border-green-500 bg-green-500 text-black" : "border-gray-600"
                }`}
              >
                {i < progress ? "✓" : ""}
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-400">
            {t("progressText", { p: progress, n: card.target })}
          </p>
          {available > 0 && (
            <p className="rounded bg-green-500 p-3 text-center font-bold text-black">
              {t("rewardBanner", { a: available })}
            </p>
          )}
          <p className="text-sm text-gray-400">
            {t("totals", { v: card.visit_count, r: card.redeemed_count })}
          </p>
        </section>
      )}
    </main>
  );
}
export default function CardView(props: { slug: string }) {
  return (
    <Shell>
      <Card {...props} />
    </Shell>
  );
}