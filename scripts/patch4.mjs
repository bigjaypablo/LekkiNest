import { readFileSync, writeFileSync } from "node:fs";
const edit = (file, pairs) => {
  let s = readFileSync(file, "utf8");
  for (const [find, put] of pairs) {
    if (!s.includes(find)) throw new Error(file + " is missing: " + find);
    s = s.split(find).join(put);
  }
  return [file, s];
};

const files = [
  edit("src/App.jsx", [
    ["href={`#${path}`}", "href={path}"],
    ["location.hash = `/homes?${new URLSearchParams({ q })}`", "navigate(`/homes?${new URLSearchParams({ q })}`)"],
    ["useState(location.hash)", "useState(currentUrl)"],
    ["setHash(location.hash)", "setHash(currentUrl())"],
    ['"hashchange"', '"popstate"'],
    ['hash.replace(/^#/, "").split("?")', 'hash.split("?")'],
    ['!hash || hash === "#/"', 'hash === "/"'],
    ['from "./Legal.jsx";', 'from "./Legal.jsx";\nimport { currentUrl, navigate } from "./router.js";'],
    ['"#/', '"/'],
    ["`#/", "`/"],
  ]),
  edit("src/States.jsx", [['href="#/"', 'href="/"']]),
  edit("index.html", [["</head>", `  <meta name="description" content="Homes for sale and rent across the United States. A demonstration real estate website." />
    <!-- Demo listings are fictional: remove this noindex line for a real client -->
    <meta name="robots" content="noindex" />
    <meta name="theme-color" content="#0a5be0" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="Marlowe &amp; Vale" />
    <meta property="og:description" content="Homes for sale and rent. A demonstration website." />
    <meta property="og:url" content="https://lekkinest.vercel.app/" />
    <meta property="og:image" content="https://lekkinest.vercel.app/photos/hero-1-1280.webp" />
  </head>`]]),
];

const vercel = JSON.parse(readFileSync("vercel.json", "utf8"));
vercel.rewrites = [
  { source: "/sitemap.xml", destination: "/api/sitemap" },
  { source: "/((?!api/).*)", destination: "/index.html" },
];
files.push(["vercel.json", JSON.stringify(vercel, null, 2)]);

for (const [file, s] of files) writeFileSync(file, s);
console.log("Batch 4 applied");
