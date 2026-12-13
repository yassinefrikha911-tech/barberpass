import { Suspense } from "react";
import CardView from "./card-view";

async function Inner({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <CardView slug={slug} />;
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<p className="p-6">Loading...</p>}>
      <Inner params={params} />
    </Suspense>
  );
}