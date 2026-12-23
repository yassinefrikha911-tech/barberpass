"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { createClient } from "@/lib/supabase/client";
import { LangSwitcher, useLang } from "@/lib/i18n";
import Reminders from "./reminders";
import Shell from "@/lib/shell";

type Shop = { id: string; name: string; slug: string; visits_for_reward: number; reminder_days: number };
type Customer = {
    id: string;
    name: string;
    phone: string;
    visit_count: number;
    redeemed_count: number;
    last_visit: string | null;
    last_reminded_at: string | null;
};
type Notice = { ok: boolean; text: string } | null;

function Dashboard() {
    const { lang, setLang, t, dir, locale } = useLang();
    const [supabase] = useState(() => createClient());
    const [shop, setShop] = useState<Shop | null>(null);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [notice, setNotice] = useState<Notice>(null);
    const [search, setSearch] = useState("");
    const [target, setTarget] = useState("");
    const [copied, setCopied] = useState(false);
    const [shopName, setShopName] = useState("");

    const load = useCallback(async () => {
        const { data: shopData } = await supabase.from("shops").select("*").maybeSingle();
        setShop(shopData);
        if (shopData) {
            setTarget((prev) => (prev === "" ? String(shopData.visits_for_reward) : prev));
            setShopName((prev) => (prev === "" ? shopData.name : prev));
            const { data } = await supabase.from("customer_overview").select("*").order("name");
            setCustomers((data as Customer[]) ?? []);
        }
        setLoading(false);
    }, [supabase]);

    useEffect(() => {
        load();
    }, [load]);

    useEffect(() => {
        if (!notice) return;
        const id = setTimeout(() => setNotice(null), 4000);
        return () => clearTimeout(id);
    }, [notice]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return customers;
        const digits = q.replace(/\D/g, "");
        return customers.filter(
            (c) =>
                c.name.toLowerCase().includes(q) ||
                (digits.length > 0 && c.phone.replace(/\D/g, "").includes(digits))
        );
    }, [customers, search]);

    const ok = (text: string) => setNotice({ ok: true, text });
    const fail = (text: string) => setNotice({ ok: false, text });

    async function createShop(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const name = String(new FormData(e.currentTarget).get("name")).trim();
        const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        const slug = `${base || "shop"}-${Math.random().toString(36).slice(2, 6)}`;
        const { error } = await supabase.from("shops").insert({ name, slug });
        if (error) fail(t("genericError"));
        load();
    }

    async function saveTarget(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!shop) return;
        const n = parseInt(target, 10);
        if (!Number.isInteger(n) || n < 1 || n > 100) return fail(t("targetInvalid"));
        const { error } = await supabase
            .from("shops")
            .update({ visits_for_reward: n })
            .eq("id", shop.id);
        if (error) {
            fail(t("genericError"));
        } else {
            ok(t("saved"));
            load();
        }
    }

    async function renameShop(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!shop) return;
        const name = shopName.trim();
        if (!name) return fail(t("nameInvalid"));
        const { error } = await supabase.from("shops").update({ name }).eq("id", shop.id);
        if (error) {
            fail(t("genericError"));
        } else {
            setShopName(name);
            ok(t("saved"));
            load();
        }
    }
    async function addCustomer(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!shop) return;
        const formEl = e.currentTarget;
        const data = new FormData(formEl);
        const name = String(data.get("name")).trim();
        const phone = String(data.get("phone")).trim();
        if (phone.replace(/\D/g, "").length < 8) return fail(t("phoneInvalid"));
        const { error } = await supabase
            .from("customers")
            .insert({ shop_id: shop.id, name, phone });
        if (error) {
            fail(error.code === "23505" ? t("phoneExists") : t("genericError"));
        } else {
            ok(t("customerAdded", { name }));
            formEl.reset();
            load();
        }
    }

    async function addVisit(c: Customer) {
        const { error } = await supabase.from("visits").insert({ customer_id: c.id });
        if (error) {
            fail(error.code === "23505" ? t("visitToday") : t("genericError"));
        } else {
            ok(t("visitAdded", { name: c.name }));
            load();
        }
    }
    async function deleteCustomer(c: Customer) {
        if (!window.confirm(t("confirmDelete", { name: c.name }))) return;
        const { error } = await supabase.from("customers").delete().eq("id", c.id);
        if (error) {
            fail(t("genericError"));
        } else {
            ok(t("customerDeleted", { name: c.name }));
            load();
        }
    }
    async function redeemReward(c: Customer) {
        if (!window.confirm(t("confirmRedeem", { name: c.name }))) return;
        const { error } = await supabase.from("redemptions").insert({ customer_id: c.id });
        if (error) {
            fail(t("genericError"));
        } else {
            ok(t("rewardRedeemed", { name: c.name }));
            load();
        }
    }

    async function copyLink() {
        if (!shop) return;
        try {
            await navigator.clipboard.writeText(`${(process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NEXT_PUBLIC_SITE_URL ?? window.location.origin)))))))))}/s/${shop.slug}`);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch { }
    }

    const input = "rounded border border-gray-500 bg-transparent px-3 py-3";
    const button = "rounded bg-white px-4 py-3 font-medium text-black";
    const rewardButton = "rounded bg-green-500 px-4 py-3 font-medium text-black";

    if (loading) return <p>{t("loading")}</p>;

    if (!shop) {
        return (
            <div dir={dir} className="flex max-w-sm flex-col gap-4">
                <LangSwitcher lang={lang} setLang={setLang} />
                <form onSubmit={createShop} className="flex flex-col gap-3">
                    <h1 className="text-2xl font-bold">{t("createShopTitle")}</h1>
                    <input name="name" required placeholder={t("shopNamePlaceholder")} className={input} />
                    <button className={button}>{t("createShopBtn")}</button>
                    {notice && <p className="text-red-400">{notice.text}</p>}
                </form>
            </div>
        );
    }

    return (
        <div dir={dir} className="flex w-full flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold">{shop.name}</h1>
                <LangSwitcher lang={lang} setLang={setLang} />
            </div>      <form onSubmit={renameShop} className="flex flex-col gap-1">
                <label className="text-sm text-gray-400">{t("renameLabel")}</label>
                <div className="flex gap-2">
                    <input
                        value={shopName}
                        onChange={(e) => setShopName(e.target.value)}
                        maxLength={60}
                        className={`${input} flex-1 sm:max-w-sm`}
                    />
                    <button className={button}>{t("save")}</button>
                </div>
            </form>

            {notice && (
                <p
                    className={`rounded p-3 ${notice.ok ? "bg-green-900 text-green-200" : "bg-red-900 text-red-200"
                        }`}
                >
                    {notice.text}
                </p>
            )}

            <div className="flex flex-col gap-4 rounded-lg border border-gray-700 p-4 sm:flex-row sm:items-center">
                <div className="w-fit rounded bg-white p-2">
                    <QRCodeSVG value={`${(process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NEXT_PUBLIC_SITE_URL ?? window.location.origin))))))))}/s/${shop.slug}`} size={120} />
                </div>
                <div className="flex flex-col gap-2">
                    <p className="font-medium">{t("qrTitle")}</p>
                    <a
                        className="text-sm text-blue-400 underline"
                        href={`/s/${shop.slug}`}
                        target="_blank"
                    >
                        {t("openCustomerPage")}
                    </a>
                    <button onClick={copyLink} className="w-fit text-sm text-gray-300 underline">
                        {copied ? t("copied") : t("copyLink")}
                    </button>
                    <a href="/poster" target="_blank" className="text-sm text-gray-300 underline">
                        {t("printPoster")}
                    </a>
                    <a href="/protected/salon" className="text-sm text-gray-300 underline">
                        Ma page salon · صفحة الصالون
                    </a>
                </div>
                <form onSubmit={saveTarget} className="flex flex-col gap-2 sm:ms-auto">
                    <label className="text-sm text-gray-400">{t("targetLabel")}</label>
                    <div className="flex gap-2">
                        <input
                            type="number"
                            min={1}
                            max={100}
                            value={target}
                            onChange={(e) => setTarget(e.target.value)}
                            className={`${input} w-24`}
                        />
                        <button className={button}>{t("save")}</button>
                    </div>
                </form>
            </div>

            <Reminders shop={shop} customers={customers} lang={lang} onChange={load} />
            <div className="flex flex-col gap-3">
                <h2 className="text-lg font-semibold">{t("addCustomerTitle")}</h2>
                <form onSubmit={addCustomer} className="flex flex-col gap-3 sm:flex-row">
                    <input
                        name="name"
                        required
                        placeholder={t("namePlaceholder")}
                        className={`${input} flex-1`}
                    />
                    <input
                        name="phone"
                        type="tel"
                        required
                        placeholder={t("phonePlaceholder")}
                        className={`${input} flex-1`}
                    />
                    <button className={button}>{t("addCustomer")}</button>
                </form>
            </div>

            <div className="flex flex-col gap-3">
                <h2 className="text-lg font-semibold">{t("customersCount", { n: customers.length })}</h2>
                <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t("searchPlaceholder")}
                    className={input}
                />

                {customers.length === 0 ? (
                    <p className="text-gray-400">{t("noCustomers")}</p>
                ) : filtered.length === 0 ? (
                    <p className="text-gray-400">{t("noResults")}</p>
                ) : (
                    <ul className="flex flex-col gap-3">
                        {filtered.map((c) => {
                            const progress = c.visit_count % shop.visits_for_reward;
                            const available = Math.max(
                                0,
                                Math.floor(c.visit_count / shop.visits_for_reward) - c.redeemed_count
                            );
                            return (
                                <li
                                    key={c.id}
                                    className="flex flex-col gap-3 rounded-lg border border-gray-700 p-4 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div className="flex flex-1 flex-col gap-1">
                                        <p className="text-lg font-medium">{c.name}</p>
                                        <p className="text-sm text-gray-400">
                                            <span dir="ltr">{c.phone}</span> ·{" "}
                                            {t("visitsProgress", { p: progress, n: shop.visits_for_reward })}
                                        </p>
                                        <div className="h-2 w-full max-w-xs rounded bg-gray-700">
                                            <div
                                                className="h-2 rounded bg-green-500"
                                                style={{ width: `${(progress / shop.visits_for_reward) * 100}%` }}
                                            />
                                        </div>
                                        <p className="text-sm text-gray-400">
                                            {t("rewardsLine", { a: available, r: c.redeemed_count })}
                                        </p>
                                        <p className="text-sm text-gray-400">
                                            {c.last_visit
                                                ? t("lastVisit", {
                                                    d: new Date(c.last_visit).toLocaleDateString(locale, {
                                                        day: "numeric",
                                                        month: "short",
                                                        year: "numeric",
                                                    }),
                                                })
                                                : t("noVisitYet")}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {available > 0 && (
                                            <button onClick={() => redeemReward(c)} className={rewardButton}>
                                                {t("redeem")}
                                            </button>
                                        )}
                                        <button onClick={() => addVisit(c)} className={button}>
                                            {t("addVisit")}
                                        </button>
                                        <button
                                            onClick={() => deleteCustomer(c)}
                                            className="rounded px-4 py-3 font-medium text-red-400"
                                            style={{ border: "1px solid #cfd9d6" }}
                                        >
                                            {t("deleteBtn")}
                                        </button>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </div>
    );
}
export default function DashboardPage() {
    return (
        <Shell staff>
            <link rel="manifest" href="/pro-manifest" />
            <link rel="apple-touch-icon" href="/pwa-icon/180" />
            <Dashboard />
        </Shell>
    );
}