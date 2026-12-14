"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { LangSwitcher, useLang } from "@/lib/i18n";
import Shell from "@/lib/shell";

type CardData = {
  shop_name: string;
  customer_name: string;
  visit_count: number;
  redeemed_count: number;
  target: number;
};
type Msg = "" | "notFound" | "error" | "tooMany" | "phone" | "name";

const svg = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function Stamp({ filled, gift }: { filled: boolean; gift: boolean }) {
  return (
    <div
      className={`flex h-12 w-12 items-center justify-center rounded-full ${
        filled
          ? "bg-white text-[#0f766e] shadow"
          : "border-2 border-dashed border-white/60 text-white/80"
      }`}
    >
      {gift ? (
        <svg {...svg}>
          <polyline points="20 12 20 22 4 22 4 12" />
          <rect x="2" y="7" width="20" height="5" />
          <line x1="12" y1="22" x2="12" y2="7" />
          <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
          <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
        </svg>
      ) : filled ? (
        <svg {...svg}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : null}
    </div>
  );
}

function Card({ slug }: { slug: string }) {
  const { lang, setLang, t, dir } = useLang();
  const [supabase] = useState(() => createClient());
  const [shopName, setShopName] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [card, setCard] = useState<CardData | null>(null);
  const [welcome, setWelcome] = useState(false);
  const [mode, setMode] = useState<"lookup" | "signup">("lookup");
  const [msg, setMsg] = useState<Msg>("");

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
    if (error) return setMsg("error");
    const row = (data as CardData[] | null)?.[0];
    if (!row) {
      setCard(null);
      return setMsg("notFound");
    }
    setMsg("");
    setWelcome(false);
    setCard(row);
  }

  async function signup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name")).trim();
    const phone = String(f.get("phone"));
    const accepts = f.get("accepts") === "on";
    if (name.length < 2) return setMsg("name");
    if (phone.replace(/\D/g, "").length < 8) return setMsg("phone");
    const { data, error } = await supabase.rpc("register_customer", {
      p_slug: slug,
      p_name: name,
      p_phone: phone,
      p_accepts: accepts,
    });
    if (error) {
      const m = error.message;
      return setMsg(
        m.includes("too_many")
          ? "tooMany"
          : m.includes("invalid_phone")
            ? "phone"
            : m.includes("invalid_name")
              ? "name"
              : "error"
      );
    }
    const row = (data as CardData[] | null)?.[0];
    if (!row) return setMsg("error");
    setMsg("");
    setWelcome(true);
    setCard(row);
  }

  function reset() {
    setCard(null);
    setWelcome(false);
    setMsg("");
  }

  if (!checked) return <p className="p-6">{t("loading")}</p>;
  if (!shopName) return <p className="p-6">{t("shopNotFound")}</p>;

  const msgText: Record<Exclude<Msg, "">, string> = {
    notFound: t("notFoundCard"),
    error: t("genericError"),
    tooMany: t("tooMany"),
    phone: t("phoneInvalid"),
    name: t("nameInvalidC"),
  };

  const field = "rounded-xl px-4 py-3";
  const primary = "rounded-xl bg-[#0f766e] px-4 py-3 font-semibold text-white";

  let cardView = null;
  if (card) {
    const target = card.target;
    const progress = card.visit_count % target;
    const available = Math.max(
      0,
      Math.floor(card.visit_count / target) - card.redeemed_count
    );
    const shown = available > 0 && progress === 0 ? target : progress;
    cardView = (
      <section className="flex flex-col gap-4">
        {welcome && (
          <p className="rounded-2xl bg-[#dcf3ee] p-3 text-[#0b4f49]">
            {t("welcome", { name: card.customer_name })}
          </p>
        )}
        <div
          className="rounded-3xl p-6 text-white shadow-lg"
          style={{ background: "linear-gradient(135deg,#0f766e,#115e59)" }}
        >
          <p className="text-xs font-semibold tracking-widest text-white/85">
            {t("cardLabel")}
          </p>
          <p className="mt-1 text-2xl font-extrabold">{card.shop_name}</p>
          <div className="my-5 grid grid-cols-5 justify-items-center gap-3" dir="ltr">
            {Array.from({ length: target }).map((_, i) => (
              <Stamp key={i} filled={i < shown} gift={i === target - 1} />
            ))}
          </div>
          <div className="flex items-end justify-between gap-3">
            <p className="text-lg font-semibold">{card.customer_name}</p>
            <p className="text-sm text-white/85" dir="ltr">
              {shown}/{target}
            </p>
          </div>
        </div>

        {available > 0 ? (
          <p className="rounded-2xl bg-[#f59e0b] p-4 text-center font-bold text-[#14201d]">
            {t("rewardBanner", { a: available })}
          </p>
        ) : (
          <p className="text-center font-medium">
            {t("leftText", { n: target - progress })}
          </p>
        )}
        <p className="text-center text-sm text-gray-400">
          {t("totals", { v: card.visit_count, r: card.redeemed_count })}
        </p>
        <button onClick={reset} className="text-sm underline">
          {t("otherCard")}
        </button>
      </section>
    );
  }

  return (
    <main dir={dir} className="mx-auto flex min-h-screen max-w-sm flex-col gap-6 py-4">
      <LangSwitcher lang={lang} setLang={setLang} />
      <h1 className="text-3xl font-bold">{shopName}</h1>

      {cardView ?? (
        <>
          {mode === "lookup" ? (
            <form onSubmit={lookup} className="flex flex-col gap-3">
              <label className="text-sm text-gray-400">{t("cardPrompt")}</label>
              <input
                name="phone"
                type="tel"
                dir="ltr"
                required
                placeholder="58 123 456"
                className={field}
              />
              <button className={primary}>{t("showCard")}</button>
            </form>
          ) : (
            <form onSubmit={signup} className="flex flex-col gap-3">
              <h2 className="text-lg font-semibold">{t("signupTitle")}</h2>
              <input name="name" required placeholder={t("yourName")} className={field} />
              <input
                name="phone"
                type="tel"
                dir="ltr"
                required
                placeholder="58 123 456"
                className={field}
              />
              <label className="flex items-start gap-3 text-sm">
                <input name="accepts" type="checkbox" className="mt-1 h-5 w-5" />
                <span>{t("acceptReminders")}</span>
              </label>
              <button className={primary}>{t("createCard")}</button>
            </form>
          )}

          {msg && <p className="text-red-400">{msgText[msg]}</p>}

          <button
            onClick={() => {
              setMode(mode === "lookup" ? "signup" : "lookup");
              setMsg("");
            }}
            className="text-sm font-semibold text-[#0f766e] underline"
          >
            {mode === "lookup" ? t("newHere") : t("haveCard")}
          </button>
        </>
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