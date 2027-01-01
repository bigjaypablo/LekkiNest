import { readFileSync, writeFileSync } from "node:fs";
let s = readFileSync("src/App.jsx", "utf8");
const swap = (find, put) => {
  if (!s.includes(find)) throw new Error("Could not find: " + find);
  s = s.replace(find, () => put);
};

swap('from "./States.jsx";', 'from "./States.jsx";\nimport { Legal, pages } from "./Legal.jsx";');
swap("  else view = <NotFound />;", "  else if (pages[path]) view = <Legal path={path} />;\n  else view = <NotFound />;");

swap('window.scrollTo({ top: 0, behavior: "instant" }); };', 'window.scrollTo({ top: 0, behavior: "instant" }); document.getElementById("main")?.focus({ preventScroll: true }); };');

swap("  const homes = raw.map", `  useEffect(() => {
    const home = !hash || hash === "#/";
    const heading = !home && document.querySelector("main h1")?.textContent;
    document.title = \`\${heading || "Homes across the US"} | \${BRAND}\`;
  }, [hash, raw]);

  useEffect(() => {
    const esc = e => { if (e.key === "Escape") setMenu(false); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  const homes = raw.map`);

swap("      <header>", `      <button className="skip" onClick={() => document.getElementById("main").focus()}>Skip to content</button>
      <header>`);
swap("<main>{view}</main>", '<main id="main" tabIndex={-1}>{view}</main>');
swap('<p className="muted">{status || `', '<p className="muted" role="status">{status || `');
swap("<p>Demonstration project.", `<div className="foot legal">{Object.entries(pages).map(([path, [title]]) => <a key={path} href={\`#\${path}\`}>{title}</a>)}</div>
          <p>Equal Housing Opportunity.</p>
          <p>Demonstration project.`);

writeFileSync("src/App.jsx", s);
console.log("Batch 3 applied");
