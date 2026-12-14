"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Lang } from "@/lib/i18n";
import { daysSince, localeFor, reminderMessage, rt, whatsappUrl } from "@/lib/reminders";

type ShopInfo = { id: string; name: string; slug: string; reminder_days: number };
type CustomerInfo = {
  id: string;
  name: string;
  phone: string;
  last_visit: string | null;
  last_reminded_at: string | null;
  accepts_reminders?: boolean;
};

export default function Reminders({
  shop,
  customers,
  lang,
  onChange,
}: {
  shop: ShopInfo;
  customers: CustomerInfo[];
  lang: Lang;
  onChange: () => void | Promise<void>;
}) {
  const [supabase] = useState(() => createClient());
  const limit = shop.reminder_days ?? 25;
  const [days, setDays] = useState(String(limit));
  const [msgLang, setMsgLang] = useState<Lang | null>(null);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const messageLang = msgLang ?? lang;

  const due = useMemo(() => {
    return customers
      .filter((c) => c.accepts_reminders !== false && c.last_visit && daysSince(c.last_visit) >= limit)
      .map((c) => ({
        c,
        days: daysSince(c.last_visit as string),
        reminded:
          !!c.last_reminded_at &&
          new Date(c.last_reminded_at) > new Date(c.last_visit as string),
      }))
      .sort((a, b) => Number(a.reminded) - Number(b.reminded) || b.days - a.days);
  }, [customers, limit]);

  async function saveDays(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const n = parseInt(days, 10);
    if (!Number.isInteger(n) || n < 1 || n > 365) {
      setStatus({ ok: false, text: rt(lang, "invalid") });
      return;
    }
    const { error } = await supabase.from("shops").update({ reminder_days: n }).eq("id", shop.id);
    if (error) {
      setStatus({ ok: false, text: rt(lang, "error") });
    } else {
      setStatus({ ok: true, text: rt(lang, "saved") });
      await onChange();
    }
  }

  async function markReminded(id: string) {
    await supabase
      .from("customers")
      .update({ last_reminded_at: new Date().toISOString() })
      .eq("id", id);
    await onChange();
  }

  const link = `${(process.env.NEXT_PUBLIC_SITE_URL ?? window.location.origin)}/s/${shop.slug}`;
  const input = "rounded border border-gray-500 bg-transparent px-3 py-2";

  return (
    <details className="rounded-lg border border-gray-700 p-4">
      <summary className="cursor-pointer text-lg font-semibold">
        {rt(lang, "title")} ({due.length})
      </summary>

      <div className="mt-4 flex flex-col gap-4">
        <p className="text-sm text-gray-400">{rt(lang, "intro", { d: limit })}</p>

        <div className="flex flex-wrap items-end gap-4">
          <form onSubmit={saveDays} className="flex flex-col gap-1">
            <label className="text-sm text-gray-400">{rt(lang, "daysLabel")}</label>
            <div className="flex gap-2">
              <input
                type="number"
                min={1}
                max={365}
                value={days}
                onChange={(e) => setDays(e.target.value)}
                className={`${input} w-24`}
              />
              <button className="rounded bg-white px-4 py-2 font-medium text-black">
                {rt(lang, "save")}
              </button>
            </div>
          </form>

          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-400">{rt(lang, "msgLang")}</label>
            <select
              value={messageLang}
              onChange={(e) => setMsgLang(e.target.value as Lang)}
              className={`${input} bg-black`}
            >
              <option value="fr">Français</option>
              <option value="ar">العربية</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        {status && (
          <p className={status.ok ? "text-green-400" : "text-red-400"}>{status.text}</p>
        )}

        <p className="text-sm text-gray-400">{rt(lang, "hint")}</p>

        {due.length === 0 ? (
          <p className="text-gray-300">{rt(lang, "none")}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {due.map(({ c, days: d, reminded }) => (
              <li
                key={c.id}
                className="flex flex-col gap-3 rounded border border-gray-700 p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium">{c.name}</p>
                  <p className="text-sm text-gray-400">
                    <span dir="ltr">{c.phone}</span> · {rt(lang, "daysAgo", { n: d })}
                  </p>
                  {reminded && c.last_reminded_at && (
                    <p className="text-sm text-amber-400">
                      {rt(lang, "reminded", {
                        d: new Date(c.last_reminded_at).toLocaleDateString(localeFor(lang), {
                          day: "numeric",
                          month: "short",
                        }),
                      })}
                    </p>
                  )}
                </div>
                <a
                  href={whatsappUrl(
                    c.phone,
                    reminderMessage(messageLang, c.name, shop.name, link)
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    void markReminded(c.id);
                  }}
                  className={`rounded px-4 py-3 text-center font-medium text-black ${
                    reminded ? "bg-gray-300" : "bg-green-500"
                  }`}
                >
                  {reminded ? rt(lang, "sendAgain") : rt(lang, "send")}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </details>
  );
}