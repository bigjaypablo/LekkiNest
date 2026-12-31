import { writeFile } from "node:fs/promises";
const key = process.env.PIXABAY_KEY;
if (!key) throw new Error("No Pixabay key given");

const sets = {
  exterior: "modern house exterior",
  living: "living room interior",
  kitchen: "modern kitchen interior",
  bedroom: "bedroom interior",
};

for (const [name, q] of Object.entries(sets)) {
  const url = new URL("https://pixabay.com/api/");
  url.search = new URLSearchParams({ key, q, image_type: "photo", orientation: "horizontal", min_width: "1280", safesearch: "true", per_page: "20" });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Pixabay said ${res.status}. Check your key.`);
  const hits = (await res.json()).hits.filter(h => !h.isAiGenerated).slice(0, 6);
  if (!hits.length) throw new Error(`No photos found for ${q}`);
  for (let i = 0; i < 6; i++) {
    const img = await fetch(hits[i % hits.length].largeImageURL);
    if (!img.ok) throw new Error("A photo failed to download. Run the script again.");
    await writeFile(`public/photos/${name}-${i + 1}.jpg`, Buffer.from(await img.arrayBuffer()));
  }
  console.log(`Saved ${name} photos`);
}
