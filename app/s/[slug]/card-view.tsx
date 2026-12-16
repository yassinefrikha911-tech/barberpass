"use client";

import { useEffect, useRef, useState } from "react";
import { Bebas_Neue } from "next/font/google";
import { createClient } from "@/lib/supabase/client";
import { LangSwitcher, useLang, type Key } from "@/lib/i18n";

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
function RewardCut({
  t,
  count,
}: {
  t: (key: Key, vars?: Record<string, string | number>) => string;
  count: number;
}) {
  const [p, setP] = useState(0);
  const [open, setOpen] = useState(false);
  const [drag, setDrag] = useState(false);
  const track = useRef<HTMLDivElement>(null);

  function finish() {
    setP(1);
    setOpen(true);
    try {
      navigator.vibrate?.(40);
    } catch { }
  }

  function move(clientX: number) {
    const el = track.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const v = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    if (v >= 0.96) {
      setDrag(false);
      finish();
    } else {
      setP(v);
    }
  }

  function reset() {
    setOpen(false);
    setP(0);
  }

  const half = (top: boolean) => (
    <div
      className="bp-anim"
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        ...(top ? { top: 0 } : { bottom: 0 }),
        height: 75,
        overflow: "hidden",
        zIndex: 1,
        transformOrigin: top ? "0 100%" : "100% 0",
        transform: open
          ? top
            ? "translateY(-16px) rotate(-4deg)"
            : "translateY(16px) rotate(4deg)"
          : "none",
        transition: "transform .6s cubic-bezier(.2,.8,.2,1)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: top ? 0 : -75,
          height: 150,
          borderRadius: 16,
          background: "linear-gradient(135deg,#f59e0b,#fbbf24)",
          color: "#14201d",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
          textAlign: "center",
          padding: "0 16px",
        }}
      >
        <span style={{ fontSize: 12, letterSpacing: "0.3em", fontWeight: 700 }}>
          ★ ★ ★
        </span>
        <span className={bebas.className} style={{ fontSize: 44, lineHeight: 1 }}>
          {t("rewardReady")}
          {count > 1 ? ` ×${count}` : ""}
        </span>
        <span style={{ fontSize: 13 }}>{t("cutHint")}</span>
      </div>
    </div>
  );

  const colors = ["#0f766e", "#f59e0b", "#c8342b", "#2b4a7a", "#fbbf24"];

  return (
    <div dir="ltr">
      <style>{`
        @keyframes bpfall {
          from { transform: translateY(-10px) rotate(0deg); opacity: 1; }
          to { transform: translateY(170px) rotate(540deg); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .bp-anim, .bp-confetti { animation: none !important; transition: none !important; }
          .bp-confetti { display: none; }
        }
      `}</style>

      <div ref={track} style={{ position: "relative", height: 150, marginBottom: 16 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 16,
            background: "#fff7e0",
            border: "2px dashed #f59e0b",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            textAlign: "center",
            padding: "0 12px",
            opacity: open ? 1 : 0,
            transition: "opacity .4s .25s",
          }}
        >
          <b className={bebas.className} style={{ fontSize: 34, color: "#92600a", lineHeight: 1.1 }}>
            {t("onUs")}
          </b>
          <span style={{ fontSize: 13, color: "#55615e" }}>{t("showBarber")}</span>
        </div>

        {half(true)}
        {half(false)}

        {open &&
          Array.from({ length: 18 }).map((_, i) => (
            <span
              key={i}
              className="bp-confetti"
              style={{
                position: "absolute",
                top: 0,
                left: `${(i * 5.5 + 3) % 96}%`,
                width: 8,
                height: 14,
                borderRadius: 2,
                background: colors[i % colors.length],
                zIndex: 3,
                animation: `bpfall 1.5s ease-out ${i * 0.06}s both`,
              }}
            />
          ))}

        <div
          style={{
            position: "absolute",
            left: 8,
            right: 8,
            top: 75,
            borderTop: "2px dashed rgba(20,32,29,.55)",
            zIndex: 2,
            opacity: open ? 0 : 1,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 8,
            top: 74,
            height: 3,
            width: `calc((100% - 16px) * ${p})`,
            background: "#14201d",
            zIndex: 2,
            opacity: open ? 0 : 1,
            transition: drag ? "none" : "width .3s",
            pointerEvents: "none",
          }}
        />

        {!open && (
          <div
            role="presentation"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDrag(true);
            }}
            onPointerMove={(e) => {
              if (drag) move(e.clientX);
            }}
            onPointerUp={() => {
              setDrag(false);
              setP(0);
            }}
            onPointerCancel={() => {
              setDrag(false);
              setP(0);
            }}
            style={{
              position: "absolute",
              top: 75 - 22,
              left: `calc((100% - 44px) * ${p})`,
              width: 44,
              height: 44,
              borderRadius: "50%",
              background: "#14201d",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              touchAction: "none",
              cursor: "grab",
              zIndex: 4,
              boxShadow: "0 2px 6px rgba(0,0,0,.3)",
              transition: drag ? "none" : "left .3s",
            }}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="6" cy="6" r="3" />
              <circle cx="6" cy="18" r="3" />
              <line x1="20" y1="4" x2="8.12" y2="15.88" />
              <line x1="14.47" y1="14.48" x2="20" y2="20" />
              <line x1="8.12" y1="8.12" x2="12" y2="12" />
            </svg>
          </div>
        )}
      </div>

      <div style={{ textAlign: "center" }}>
        {open ? (
          <button onClick={reset} className="text-sm underline" style={{ color: "#55615e" }}>
            {t("cutAgain")}
          </button>
        ) : (
          <button onClick={finish} className="text-sm underline" style={{ color: "#55615e" }}>
            {t("cutOpen")}
          </button>
        )}
      </div>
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
              <div className="mt-4">
                <RewardCut t={t} count={available} />
              </div>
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