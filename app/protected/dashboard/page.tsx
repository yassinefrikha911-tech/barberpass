"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { QRCodeSVG } from "qrcode.react";

type Shop = { id: string; name: string; slug: string; visits_for_reward: number };
type Customer = {
    id: string;
    name: string;
    phone: string;
    visits: { count: number }[];
    redemptions: { count: number }[];
};

export default function DashboardPage() {
    const [supabase] = useState(() => createClient());
    const [shop, setShop] = useState<Shop | null>(null);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const load = useCallback(async () => {
        const { data: shopData } = await supabase.from("shops").select("*").maybeSingle();
        setShop(shopData);
        if (shopData) {
            const { data } = await supabase
                .from("customers")
                .select("id, name, phone, visits(count), redemptions(count)")
                .order("name");
            setCustomers((data as Customer[]) ?? []);
        }
        setLoading(false);
    }, [supabase]);

    useEffect(() => {
        load();
    }, [load]);

    async function createShop(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const name = String(new FormData(e.currentTarget).get("name")).trim();
        const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        const slug = `${base || "shop"}-${Math.random().toString(36).slice(2, 6)}`;
        const { error } = await supabase.from("shops").insert({ name, slug });
        setMessage(error ? error.message : "");
        load();
    }

    async function addCustomer(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!shop) return;
        const formEl = e.currentTarget;
        const data = new FormData(formEl);
        const { error } = await supabase.from("customers").insert({
            shop_id: shop.id,
            name: String(data.get("name")).trim(),
            phone: String(data.get("phone")).trim(),
        });
        if (error) {
            setMessage(error.code === "23505" ? "This phone number is already registered." : error.message);
        } else {
            setMessage("");
            formEl.reset();
            load();
        }
    }

    async function addVisit(customerId: string) {
        const { error } = await supabase.from("visits").insert({ customer_id: customerId });
        if (error) {
            setMessage(error.code === "23505" ? "A visit was already added today for this customer." : error.message);
        } else {
            setMessage("");
            load();
        }
    }

    async function redeemReward(customerId: string) {
        const { error } = await supabase.from("redemptions").insert({ customer_id: customerId });
        if (error) {
            setMessage(error.message);
        } else {
            setMessage("");
            load();
        }
    }

    const input = "rounded border border-gray-500 bg-transparent px-3 py-2";
    const button = "rounded bg-white px-4 py-2 font-medium text-black";
    const rewardButton = "rounded bg-green-500 px-4 py-2 font-medium text-black";

    if (loading) return <p>Loading...</p>;

    if (!shop) {
        return (
            <form onSubmit={createShop} className="flex max-w-sm flex-col gap-3">
                <h1 className="text-2xl font-bold">Create your barbershop</h1>
                <input name="name" required placeholder="Shop name" className={input} />
                <button className={button}>Create shop</button>
                {message && <p className="text-red-400">{message}</p>}
            </form>
        );
    }

    return (
        <div className="flex w-full flex-col gap-6">
            <h1 className="text-2xl font-bold">{shop.name}</h1>
            <p className="text-sm text-gray-400">Reward after {shop.visits_for_reward} visits</p>
            <div className="flex items-center gap-4 rounded border border-gray-700 p-4">
                <div className="rounded bg-white p-2">
                    <QRCodeSVG value={`${window.location.origin}/s/${shop.slug}`} size={120} />
                </div>
                <div>
                    <p className="font-medium">Shop QR code</p>
                    <a className="text-sm text-blue-400 underline" href={`/s/${shop.slug}`} target="_blank">
                        Open customer page
                    </a>
                </div>
            </div>


            <form onSubmit={addCustomer} className="flex flex-wrap gap-3">
                <input name="name" required placeholder="Customer name" className={input} />
                <input name="phone" required placeholder="Phone number" className={input} />
                <button className={button}>Add customer</button>
            </form>

            {message && <p className="text-red-400">{message}</p>}

            <ul className="flex flex-col gap-3">
                {customers.map((c) => {
                    const count = c.visits[0]?.count ?? 0;
                    const used = c.redemptions[0]?.count ?? 0;
                    const progress = count % shop.visits_for_reward;
                    const available = Math.max(0, Math.floor(count / shop.visits_for_reward) - used);
                    return (
                        <li key={c.id} className="flex items-center justify-between gap-3 rounded border border-gray-700 p-4">
                            <div>
                                <p className="font-medium">{c.name}</p>
                                <p className="text-sm text-gray-400">
                                    {c.phone} · {progress}/{shop.visits_for_reward} visits
                                </p>
                                <p className="text-sm text-gray-400">
                                    {available} reward(s) available · {used} redeemed
                                </p>
                            </div>
                            <div className="flex gap-2">
                                {available > 0 && (
                                    <button onClick={() => redeemReward(c.id)} className={rewardButton}>
                                        Redeem reward
                                    </button>
                                )}
                                <button onClick={() => addVisit(c.id)} className={button}>
                                    Add visit
                                </button>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}