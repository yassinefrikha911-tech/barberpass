"use client";

import { useEffect, useState } from "react";
import { Bebas_Neue } from "next/font/google";
import { createClient } from "@/lib/supabase/client";
import { LangSwitcher, useLang } from "@/lib/i18n";

const bebas = Bebas_Neue({ weight: "400", subsets: ["latin"] });

type CardData = {
  shop_name: string;
  customer_name: string;
  visit_count: number;
  redeemed_count: number;
  target: number;
  last_visit: string | null;
  card_no: number;
};
type Msg = "" | "notFound" | "error" | "tooMany" | "phone" | "name";

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="fixed inset-0 z-50 overflow-auto"
      style={{
        background: "#0f3d3a",
        color: "#fff",
        fontFamily: "system-ui, 'Segoe UI', sans-serif",
      }}
    >
      {children}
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

  if (!checked)
    return (
      <Frame>
        <p className="p-6">{t("loading")}</p>
      </Frame>
    );
  if (!shopName)
    return (
      <Frame>
        <p className="p-6">{t("shopNotFound")}</p>
      </Frame>
    );

  const msgText: Record<Exclude<Msg, "">, string> = {
    notFound: t("notFoundCard"),
    error: t("genericError"),
    tooMany: t("tooMany"),
    phone: t("phoneInvalid"),
    name: t("nameInvalidC"),
  };

  const field = "rounded-xl bg-white px-4 py-3 text-[#14201d]";
  const amber = { background: "#f59e0b", color: "#14201d" };

  let ticket = null;
  if (card) {
    const target = card.target;
    const progress = card.visit_count % target;
    const available = Math.max(
      0,
      Math.floor(card.visit_count / target) - card.redeemed_count
    );
    const shown = available > 0 && progress === 0 ? target : progress;
    const days = card.last_visit
      ? Math.max(
          0,
          Math.floor((Date.now() - new Date(card.last_visit).getTime()) / 86400000)
        )
      : null;

    const stats: [string, string][] = [
      [String(card.visit_count), t("statVisits")],
      [String(card.redeemed_count), t("statRewards")],
      [days === null ? "–" : String(days), t("statDays")],
    ];

    ticket = (
      <>
        {welcome && (
          <p className="rounded-2xl p-3" style={{ background: "#dcf3ee", color: "#0b4f49" }}>
            {t("welcome", { name: card.customer_name })}
          </p>
        )}

        <div className="relative" style={{ background: "#fff", borderRadius: 20, color: "#14201d" }}>
          <div
            style={{
              background: "#0f766e",
              color: "#fff",
              borderRadius: "20px 20px 0 0",
              padding: "20px 24px",
            }}
          >
            <p style={{ fontSize: 12, letterSpacing: "0.2em", opacity: 0.85 }}>
              {t("cardLabel")}
            </p>
            <h1
              className={bebas.className}
              style={{ fontSize: 36, letterSpacing: "0.06em", lineHeight: 1.1 }}
            >
              {card.shop_name.toUpperCase()}
            </h1>
          </div>

          <div style={{ padding: "18px 24px 0", textAlign: "center" }}>
            <div
              className={bebas.className}
              dir="ltr"
              style={{ fontSize: 130, lineHeight: 1, color: "#0f766e" }}
            >
              {shown}
              <span style={{ fontSize: 48, color: "#55615e" }}>/{target}</span>
            </div>
            <div className="flex flex-wrap justify-center gap-2" dir="ltr">
              {Array.from({ length: target }).map((_, i) => {
                const on = i < shown;
                return (
                  <span
                    key={i}
                    className="flex h-[30px] w-[30px] items-center justify-center rounded-full text-sm font-semibold"
                    style={
                      on
                        ? { background: "#0f766e", color: "#fff" }
                        : { border: "2px dashed #9db3af", color: "#9db3af" }
                    }
                  >
                    {on ? "✓" : i === target - 1 ? "★" : ""}
                  </span>
                );
              })}
            </div>
            {available > 0 ? (
              <p
                className="mt-4 rounded-xl p-3 text-center font-bold"
                style={amber}
              >
                {t("rewardBanner", { a: available })}
              </p>
            ) : (
              <p className="mt-4" style={{ fontSize: 16 }}>
                {t("leftText", { n: target - progress })}
              </p>
            )}
          </div>

          <div
            className="relative mt-5"
            style={{ borderTop: "2px dashed #b8c7c4" }}
          >
            <span
              className="absolute"
              style={{
                top: -16,
                left: -15,
                width: 30,
                height: 30,
                borderRadius: "50%",
                background: "#0f3d3a",
              }}
            />
            <span
              className="absolute"
              style={{
                top: -16,
                right: -15,
                width: 30,
                height: 30,
                borderRadius: "50%",
                background: "#0f3d3a",
              }}
            />
          </div>

          <div className="flex flex-col gap-3" style={{ padding: "18px 24px 24px" }}>
            <div className="flex items-center justify-between gap-3">
              <b style={{ fontSize: 20 }}>{card.customer_name}</b>
              <span dir="ltr" style={{ fontSize: 13, color: "#55615e" }}>
                N° {String(card.card_no).padStart(4, "0")}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {stats.map(([n, label]) => (
                <div
                  key={label}
                  className="rounded-xl p-2 text-center"
                  style={{ background: "#e4f2ef" }}
                >
                  <div
                    className={bebas.className}
                    style={{ fontSize: 34, lineHeight: 1.1, color: "#0f766e" }}
                  >
                    {n}
                  </div>
                  <div style={{ fontSize: 11, color: "#55615e", lineHeight: 1.2 }}>
                    {label}
                  </div>
                </div>
              ))}
            </div>
            <div
              aria-hidden="true"
              style={{
                height: 30,
                background:
                  "repeating-linear-gradient(90deg,#14201d 0 2px,#fff 2px 5px,#14201d 5px 6px,#fff 6px 10px)",
              }}
            />
          </div>
        </div>

        <button onClick={reset} className="text-sm underline">
          {t("otherCard")}
        </button>
      </>
    );
  }

  return (
    <Frame>
      <main dir={dir} className="mx-auto flex min-h-full max-w-sm flex-col gap-5 p-5">
        <LangSwitcher lang={lang} setLang={setLang} />

        {ticket ?? (
          <>
            <h1
              className={bebas.className}
              style={{ fontSize: 44, letterSpacing: "0.05em", lineHeight: 1.1 }}
            >
              {shopName.toUpperCase()}
            </h1>

            {mode === "lookup" ? (
              <form onSubmit={lookup} className="flex flex-col gap-3">
                <label className="text-sm" style={{ color: "#cfe3df" }}>
                  {t("cardPrompt")}
                </label>
                <input
                  name="phone"
                  type="tel"
                  dir="ltr"
                  required
                  placeholder="58 123 456"
                  className={field}
                />
                <button className="rounded-xl px-4 py-3 font-semibold" style={amber}>
                  {t("showCard")}
                </button>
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
                <button className="rounded-xl px-4 py-3 font-semibold" style={amber}>
                  {t("createCard")}
                </button>
              </form>
            )}

            {msg && <p style={{ color: "#fca5a5" }}>{msgText[msg]}</p>}

            <button
              onClick={() => {
                setMode(mode === "lookup" ? "signup" : "lookup");
                setMsg("");
              }}
              className="text-sm font-semibold underline"
            >
              {mode === "lookup" ? t("newHere") : t("haveCard")}
            </button>
          </>
        )}
      </main>
    </Frame>
  );
}

export default function CardView(props: { slug: string }) {
  return <Card {...props} />;
}