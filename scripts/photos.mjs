import { writeFile } from "node:fs/promises";
const key = process.env.PIXABAY_KEY;
if (!key) throw new Error("No Pixabay key given");

const sets = [
  ["hero", "luxury villa pool", 1],
  ["exterior", "luxury modern house architecture", 6],
  ["living", "luxury living room interior", 6],
  ["kitchen", "modern kitchen interior design", 6],
  ["bedroom", "luxury bedroom interior", 6],
];

async function search(q, extra) {
  const url = new URL("https://pixabay.com/api/");
  url.search = new URLSearchParams({ key, q, image_type: "photo", orientation: "horizontal", min_width: "1920", safesearch: "true", per_page: "30", ...extra });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Pixabay said ${res.status}. Check your key.`);
  return (await res.json()).hits.filter(h => !h.isAiGenerated);
}

for (const [name, q, count] of sets) {
  let hits = await search(q, { editors_choice: "true" });
  if (hits.length < count) hits = [...hits, ...(await search(q, {}))];
  if (!hits.length) throw new Error(`No photos found for ${q}`);
  for (let i = 0; i < count; i++) {
    const img = await fetch(hits[i % hits.length].largeImageURL);
    if (!img.ok) throw new Error("A download failed. Run it again.");
    await writeFile(`public/photos/${name}-${i + 1}.jpg`, Buffer.from(await img.arrayBuffer()));
  }
  console.log(`Saved ${name}`);
}
