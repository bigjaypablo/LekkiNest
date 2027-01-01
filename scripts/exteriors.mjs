import { writeFile } from "node:fs/promises";
const url = new URL("https://pixabay.com/api/");
url.search = new URLSearchParams({ key: process.env.PIXABAY_KEY, q: "house exterior architecture", category: "buildings", image_type: "photo", orientation: "horizontal", min_width: "1920", per_page: "100" });
const res = await fetch(url);
if (!res.ok) throw new Error(`Pixabay said ${res.status}`);
const bad = /kitchen|interior|room|car|vehicle|church|ruin|abandoned|old|hut|barn/i;
const hits = (await res.json()).hits.filter(h => !h.isAiGenerated && !bad.test(h.tags) && /house|villa|home/i.test(h.tags)).slice(0, 6);
if (hits.length < 6) throw new Error("Not enough matches");
for (let i = 0; i < 6; i++) {
  const img = await fetch(hits[i].largeImageURL);
  if (!img.ok) throw new Error("Download failed, run again");
  await writeFile(`public/photos/exterior-${i + 1}.jpg`, Buffer.from(await img.arrayBuffer()));
}
console.log("New exteriors saved");
