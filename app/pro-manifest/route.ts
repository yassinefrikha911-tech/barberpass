export async function GET() {
  const manifest = {
    id: "/protected/dashboard",
    name: "BarberPass Pro",
    short_name: "BarberPass",
    description: "Espace salon",
    start_url: "/protected/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f2f5f4",
    theme_color: "#0f766e",
    icons: [
      { src: "/pwa-icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
  return new Response(JSON.stringify(manifest), {
    headers: { "Content-Type": "application/manifest+json" },
  });
}