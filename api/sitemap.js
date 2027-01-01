const SITE = "https://lekkinest.vercel.app";
const SOURCE = "https://public-api.wordpress.com/wp/v2/sites/lekkinest.wordpress.com/pages?per_page=100&_fields=id,content";

export default async function handler(req, res) {
  let homes = [];
  try {
    const r = await fetch(SOURCE, { signal: AbortSignal.timeout(8000) });
    if (r.ok) homes = (await r.json()).filter(p => p.content.rendered.includes("$")).map(p => `/home/${p.id}`);
  } catch { /* still list the fixed pages */ }
  const urls = ["/", "/homes", "/about", "/contact", ...homes];
  res.setHeader("Content-Type", "application/xml");
  res.setHeader("Vercel-CDN-Cache-Control", "max-age=3600");
  res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${SITE}${u}</loc></url>`).join("")}</urlset>`);
}
