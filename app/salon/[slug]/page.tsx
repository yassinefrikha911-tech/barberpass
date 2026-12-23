import { Suspense } from "react";
import SalonView from "./salon-view";

async function Inner({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <SalonView slug={slug} />;
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<p className="p-6">...</p>}>
      <Inner params={params} />
    </Suspense>
  );
}