"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Card = {
  shop_name: string;
  customer_name: string;
  visit_count: number;
  redeemed_count: number;
  target: number;
};

export default function CardView({ slug }: { slug: string }) {
  const [supabase] = useState(() => createClient());
  const [shopName, setShopName] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [card, setCard] = useState<Card | null>(null);
  const [message, setMessage] = useState("");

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
      setMessage("Something went wrong. Please try again.");
      return;
    }
    const row = (data as Card[])[0];
    if (!row) {
      setCard(null);
      setMessage("No card found for this number. Ask your barber to register you.");
      return;
    }
    setMessage("");
    setCard(row);
  }

  if (!checked) return <p className="p-6">Loading...</p>;
  if (!shopName) return <p className="p-6">This barbershop was not found.</p>;

  const progress = card ? card.visit_count % card.target : 0;
  const available = card
    ? Math.max(0, Math.floor(card.visit_count / card.target) - card.redeemed_count)
    : 0;

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col gap-6 p-6">
      <h1 className="text-3xl font-bold">{shopName}</h1>

      <form onSubmit={lookup} className="flex flex-col gap-3">
        <label className="text-sm text-gray-400">Enter your phone number to see your card</label>
        <input
          name="phone"
          type="tel"
          required
          placeholder="Phone number"
          className="rounded border border-gray-500 bg-transparent px-3 py-2"
        />
        <button className="rounded bg-white px-4 py-2 font-medium text-black">Show my card</button>
      </form>

      {message && <p className="text-red-400">{message}</p>}

      {card && (
        <section className="flex flex-col gap-4 rounded-lg border border-gray-700 p-5">
          <p className="text-lg font-medium">Hello {card.customer_name}!</p>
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
            {progress} of {card.target} visits toward your next reward
          </p>
          {available > 0 && (
            <p className="rounded bg-green-500 p-3 text-center font-bold text-black">
              🎁 You have {available} reward(s) to claim! Show this to your barber.
            </p>
          )}
          <p className="text-sm text-gray-400">
            Total visits: {card.visit_count} · Rewards used: {card.redeemed_count}
          </p>
        </section>
      )}
    </main>
  );
}