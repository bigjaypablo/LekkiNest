import { readFileSync, writeFileSync } from "node:fs";
let s = readFileSync("src/App.jsx", "utf8");
const swap = (find, put) => {
  if (!s.includes(find)) throw new Error("Could not find: " + find);
  s = s.replace(find, () => put);
};

swap('import "./index.css";', `import "./index.css";
import { fetchListings, readCache, writeCache } from "./data.js";
import { Skeletons, Retry, NotFound } from "./States.jsx";

const LOADING = "Loading homes…";`);
s = s.replace(/^const API = .*\n/m, "");

swap(`{status && <p className="muted">{status}</p>}
        <div className="rail">`, `{status && status !== LOADING && <><p className="muted">{status}</p><Retry /></>}
        <div className="rail">{status === LOADING && <Skeletons />}`);

swap(`<div className="grid">{list.map`, `{status && status !== LOADING && <Retry />}
      <div className="grid">{status === LOADING && <Skeletons count={6} />}{list.map`);

const start = s.indexOf("  const [raw, setRaw]");
const mid = s.indexOf("  const [hash, setHash]");
s = s.slice(0, start) + `  const [raw, setRaw] = useState(readCache);
  const [status, setStatus] = useState(() => (readCache().length ? "" : LOADING));
` + s.slice(mid);

const a = s.indexOf("  useEffect(() => {\n    fetch(API)");
const b = s.indexOf("  useEffect(() => {\n    const go");
if (a < 0 || b < 0) throw new Error("Could not find the loading code");
s = s.slice(0, a) + `  useEffect(() => {
    fetchListings()
      .then(d => {
        const list = d.map(toHome).filter(Boolean);
        setRaw(list);
        writeCache(list);
        setStatus(list.length ? "" : "No homes are listed right now.");
      })
      .catch(() => {
        if (!readCache().length) setStatus("We could not load the homes.");
      });
  }, []);

` + s.slice(b);

swap(`else view = <Home {...p} />;`, `else if (!path || path === "/") view = <Home {...p} />;
  else view = <NotFound />;`);

writeFileSync("src/App.jsx", s);
console.log("Batch 1 applied");
