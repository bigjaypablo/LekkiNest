const SOURCE = "https://public-api.wordpress.com/wp/v2/sites/lekkinest.wordpress.com/pages?_embed&per_page=100";

export default async function handler(req, res) {
  try {
    const r = await fetch(SOURCE, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`WordPress ${r.status}`);
    const data = await r.json();
    res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
    res.setHeader("Vercel-CDN-Cache-Control", "max-age=300, stale-while-revalidate=86400");
    res.status(200).json(data);
  } catch {
    res.setHeader("Cache-Control", "no-store");
    res.status(502).json({ error: "Listings unavailable" });
  }
}
