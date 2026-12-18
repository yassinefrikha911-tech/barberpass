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
type Tr = (key: Key, vars?: Record<string, string | number>) => string;
type InstallEvent = Event & { prompt: () => Promise<void> };

async function fireConfetti() {
  const confetti = (await import("canvas-confetti")).default;
  const ribbon = confetti.shapeFromPath({
    path: "M0 0 Q5 4 10 0 T20 0 L20 3 Q15 7 10 3 T0 3 Z",
  });
  const shapes: ("star" | "circle" | typeof ribbon)[] = ["star", "circle", ribbon];
  const colors = ["#0f766e", "#14b8a6", "#f59e0b", "#fbbf24", "#e11d48", "#3b82f6", "#ffffff"];
  const base = {
    shapes,
    colors,
    scalar: 1.4,
    ticks: 280,
    gravity: 0.9,
    decay: 0.92,
    disableForReducedMotion: true,
  };
  confetti({ ...base, particleCount: 80, angle: 60, spread: 80, startVelocity: 62, origin: { x: 0, y: 0.8 } });
  confetti({ ...base, particleCount: 80, angle: 120, spread: 80, startVelocity: 62, origin: { x: 1, y: 0.8 } });
  let n = 0;
  const id = setInterval(() => {
    confetti({
      ...base,
      particleCount: 5,
      angle: 90,
      spread: 140,
      startVelocity: 14,
      gravity: 0.55,
      ticks: 420,
      origin: { x: Math.random(), y: -0.05 },
    });
    if (++n > 24) clearInterval(id);
  }, 90);
}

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

function Join({
  canCut,
  cut,
  onCut,
  count,
  t,
}: {
  canCut: boolean;
  cut: boolean;
  onCut: () => void;
  count: number;
  t: Tr;
}) {
  const [p, setP] = useState(0);
  const [drag, setDrag] = useState(false);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cut) setP(0);
  }, [cut]);

  function move(x: number) {
    const el = track.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const v = Math.min(1, Math.max(0, (x - r.left - 36) / (r.width - 72)));
    if (v >= 0.97) {
      setDrag(false);
      setP(1);
      onCut();
    } else {
      setP(v);
    }
  }

  const notch = (side: "left" | "right") => (
    <span
      style={{
        position: "absolute",
        top: -16,
        [side]: -15,
        width: 30,
        height: 30,
        borderRadius: "50%",
        background: "#0f3d3a",
      }}
    />
  );

  return (
    <div style={{ position: "relative", zIndex: 2 }} dir="ltr">
      <style>{`
        @keyframes bpnudge { 0%,100% { transform: translateX(0); } 50% { transform: translateX(10px); } }
        .bp-nudge { animation: bpnudge 1.8s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .bp-anim, .bp-nudge { animation: none !important; transition: none !important; }
        }
      `}</style>

      <div
        className="bp-anim"
        style={{
          height: cut ? 104 : 0,
          overflow: "hidden",
          transition: "height .9s cubic-bezier(.34,1.56,.64,1)",
        }}
      >
        <div
          style={{
            height: 104,
            display: "flex",
            alignItems: "center",
            padding: "0 14px",
          }}
        >
          <div
            className="bp-anim"
            style={{
              width: "100%",
              borderRadius: 16,
              background: "linear-gradient(135deg,#f59e0b,#fbbf24)",
              color: "#14201d",
              textAlign: "center",
              padding: "12px",
              opacity: cut ? 1 : 0,
              transform: cut ? "translateY(0) scale(1)" : "translateY(-60px) scale(.9)",
              transition:
                "transform .8s cubic-bezier(.34,1.56,.64,1) .2s, opacity .4s .2s",
            }}
          >
            <div className={bebas.className} style={{ fontSize: 30, lineHeight: 1.1 }}>
              {t("onUs")}
            </div>
            <div style={{ fontSize: 12 }}>
              {t("showBarber")}
              {count > 1 ? ` (×${count})` : ""}
            </div>
          </div>
        </div>
      </div>

      <div
        ref={track}
        className="bp-anim"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: 0,
          zIndex: 3,
          opacity: cut ? 0 : 1,
          transition: "opacity .3s",
          pointerEvents: cut ? "none" : "auto",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 14,
            right: 14,
            top: -1,
            borderTop: "3px dashed #b8c7c4",
          }}
        />
        {notch("left")}
        {notch("right")}

        {canCut && (
          <>
            <div
              style={{
                position: "absolute",
                left: 14,
                top: -2,
                height: 3,
                width: `calc(22px + (100% - 72px) * ${p})`,
                background: "#14201d",
                transition: drag ? "none" : "width .35s cubic-bezier(.2,.8,.2,1)",
                pointerEvents: "none",
              }}
            />
            <div
              role="presentation"
              className={p === 0 && !drag ? "bp-nudge" : undefined}
              onPointerDown={(e) => {
                if (cut) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                setDrag(true);
              }}
              onPointerMove={(e) => {
                if (drag && !cut) move(e.clientX);
              }}
              onPointerUp={() => {
                setDrag(false);
                if (!cut) setP(0);
              }}
              onPointerCancel={() => {
                setDrag(false);
                if (!cut) setP(0);
              }}
              style={{
                position: "absolute",
                top: -24,
                left: `calc(12px + (100% - 72px) * ${p})`,
                width: 48,
                height: 48,
                borderRadius: "50%",
                background: "#14201d",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                touchAction: "none",
                cursor: "grab",
                boxShadow: "0 3px 8px rgba(0,0,0,.35)",
                transition: drag ? "none" : "left .35s cubic-bezier(.2,.8,.2,1)",
              }}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{
                  transform: `scaleY(${0.86 + 0.14 * Math.abs(Math.sin(p * 30))})`,
                }}
              >
                <circle cx="6" cy="6" r="3" />
                <circle cx="6" cy="18" r="3" />
                <line x1="20" y1="4" x2="8.12" y2="15.88" />
                <line x1="14.47" y1="14.48" x2="20" y2="20" />
                <line x1="8.12" y1="8.12" x2="12" y2="12" />
              </svg>
            </div>
          </>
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
  const [cut, setCut] = useState(false);
  const [installEvt, setInstallEvt] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [standalone, setStandalone] = useState(false);

  const storeKey = `bp-phone-${slug}`;

  useEffect(() => {
    supabase.rpc("get_shop_name", { p_slug: slug }).then(({ data }) => {
      setShopName((data as string | null) ?? null);
      setChecked(true);
    });
    try {
      const saved = localStorage.getItem(storeKey);
      if (saved) {
        supabase
          .rpc("get_loyalty_card", { p_slug: slug, p_phone: saved })
          .then(({ data }) => {
            const row = (data as CardData[] | null)?.[0];
            if (row) setCard(row);
          });
      }
    } catch {}
  }, [supabase, slug, storeKey]);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setStandalone(isStandalone);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvt(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  function remember(phone: string) {
    try {
      localStorage.setItem(storeKey, phone);
    } catch {}
  }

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
    setCut(false);
    remember(phone);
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
    setCut(false);
    remember(phone);
    setCard(row);
  }

  function reset() {
    setCard(null);
    setWelcome(false);
    setMsg("");
    setCut(false);
    try {
      localStorage.removeItem(storeKey);
    } catch {}
  }

  function openReward() {
    setCut(true);
    fireConfetti();
    try {
      navigator.vibrate?.([30, 40, 60]);
    } catch {}
  }

  async function install() {
    if (!installEvt) return;
    await installEvt.prompt();
    setInstallEvt(null);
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

        <div style={{ color: "#14201d" }}>
          <div
            style={{
              background: "#fff",
              overflow: "hidden",
              borderRadius: cut ? 20 : "20px 20px 0 0",
              transition: "border-radius .4s",
            }}
          >
            <div style={{ background: "#0f766e", color: "#fff", padding: "20px 24px" }}>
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

            <div style={{ padding: "18px 24px 22px", textAlign: "center" }}>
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
                <>
                  <p style={{ marginTop: 14, fontWeight: 700, color: "#92600a" }}>
                    ★ {t("rewardReady")}
                    {available > 1 ? ` ×${available}` : ""} ★
                  </p>
                  {!cut && (
                    <p style={{ fontSize: 13, color: "#55615e" }}>{t("cutHint")}</p>
                  )}
                </>
              ) : (
                <p style={{ marginTop: 14, fontSize: 16 }}>
                  {t("leftText", { n: target - progress })}
                </p>
              )}
            </div>
          </div>

          <Join
            canCut={available > 0}
            cut={cut}
            onCut={openReward}
            count={available}
            t={t}
          />

          <div
            className="bp-anim"
            style={{
              background: "#fff",
              overflow: "hidden",
              borderRadius: cut ? 20 : "0 0 20px 20px",
              transform: cut ? "rotate(-1.2deg) translateX(2px)" : "none",
              transformOrigin: "0 0",
              transition:
                "border-radius .4s, transform .9s cubic-bezier(.34,1.56,.64,1) .1s",
            }}
          >
            <div className="flex flex-col gap-3" style={{ padding: "22px 24px 24px" }}>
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
        </div>

        {available > 0 &&
          (cut ? (
            <button onClick={() => setCut(false)} className="text-sm underline">
              {t("cutAgain")}
            </button>
          ) : (
            <button onClick={openReward} className="text-sm underline">
              {t("cutOpen")}
            </button>
          ))}

        {!standalone && (
          <div
            className="flex flex-col gap-2 rounded-2xl p-4"
            style={{ background: "rgba(255,255,255,.1)" }}
          >
            <p className="font-semibold">{t("homeBenefit")}</p>
            {installEvt ? (
              <button
                onClick={install}
                className="rounded-xl px-4 py-3 font-semibold"
                style={amber}
              >
                {t("addHome")}
              </button>
            ) : (
              <p className="text-sm" style={{ color: "#cfe3df" }}>
                {ios ? t("iosHint") : t("menuHint")}
              </p>
            )}
          </div>
        )}

        <button onClick={reset} className="text-sm underline">
          {t("otherCard")}
        </button>
      </>
    );
  }

  return (
    <Frame>
      <link rel="manifest" href={`/s/${slug}/manifest.webmanifest`} />
      <link rel="apple-touch-icon" href="/pwa-icon/180" />
      <meta name="theme-color" content="#0f766e" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-title" content={shopName} />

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