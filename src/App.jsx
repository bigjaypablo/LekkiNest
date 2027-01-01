import { useEffect, useState } from "react";
import "./index.css";
import { fetchListings, readCache, writeCache } from "./data.js";
import { Skeletons, Retry, NotFound } from "./States.jsx";
import { Legal, pages } from "./Legal.jsx";

const LOADING = "Loading homes…";

const BRAND = "Marlowe & Vale";
const EMAIL = ""; // where tour requests should go

const parse = html => new DOMParser().parseFromString(html, "text/html");
const clean = html => parse(html).body.textContent.replace(/\s+/g, " ").trim();
const usd = n => "$" + Math.round(n).toLocaleString("en-US");
const photo = (name, i = 0) => `/photos/${name}-${(i % 6) + 1}.jpg`;

function toHome(page) {
  const title = clean(page.title.rendered);
  const body = clean(page.content.rendered);
  const price = body.match(/\$([\d,]+)(\/month)?/);
  if (!price) return null;
  const [name, place = ""] = title.split(" in ");
  const num = re => body.match(re)?.[1];
  return {
    id: String(page.id), title, name, place,
    amount: Number(price[1].replace(/,/g, "")),
    price: price[0], rent: Boolean(price[2]),
    beds: Number(num(/(\d+) bed/i) || 0), baths: num(/([\d.]+) bath/i), sqft: num(/([\d,]+) sq ?ft/i),
    about: body.split(/sq ?ft\.?/i).pop().trim(),
    own: [page._embedded?.["wp:featuredmedia"]?.[0]?.source_url, ...[...parse(page.content.rendered).images].map(x => x.src)].filter(Boolean),
  };
}

const specs = h => [h.beds && `${h.beds} bd`, h.baths && `${h.baths} ba`, h.sqft && `${h.sqft} sqft`].filter(Boolean).join(" | ");

const paths = {
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm5 12 5 5",
  heart: "M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z",
  tour: "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5",
  menu: "M4 7h16M4 12h16M4 17h16",
  home: "M3 11l9-8 9 8M5 10v11h14V10M10 21v-6h4v6",
  key: "M8 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm3 1 9-9m-4 4 3 3",
  tag: "M3 3h8l10 10-8 8L3 11zM7.5 7.5h.01",
};
const Icon = ({ n }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[n]} /></svg>;

function Card({ h, saved, toggle }) {
  const on = saved.includes(h.id);
  return (
    <div className="card">
      <a href={`#/home/${h.id}`}>
        <div className="shot">
          <img src={h.images[0]} alt={h.title} loading="lazy" />
          <span className="badge">{h.rent ? "For rent" : "For sale"}</span>
        </div>
        <div className="info">
          <strong>{h.price.replace("/month", "/mo")}</strong>
          <p>{specs(h)}</p>
          <p className="muted">{h.name}, {h.place}</p>
        </div>
      </a>
      <button className={`save ${on ? "on" : ""}`} onClick={() => toggle(h.id)} aria-pressed={on} aria-label={`Save ${h.title}`}><Icon n="heart" /></button>
    </div>
  );
}

function SearchBox() {
  const [q, setQ] = useState("");
  return (
    <form className="searchbox" onSubmit={e => { e.preventDefault(); location.hash = `/homes?${new URLSearchParams({ q })}`; }}>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="City, state or home type" aria-label="Search homes" />
      <button aria-label="Search"><Icon n="search" /></button>
    </form>
  );
}

function Afford({ homes }) {
  const [income, setIncome] = useState(250000);
  const [debts, setDebts] = useState(800);
  const [down, setDown] = useState(200000);
  const monthly = Math.max(0, (income / 12) * 0.36 - debts);
  const r = 6.5 / 1200;
  const max = down + (monthly * (1 - (1 + r) ** -360)) / r;
  const fits = homes.filter(h => !h.rent && h.amount <= max).length;
  const field = (label, value, set) => (
    <label>{label}<input type="number" inputMode="numeric" min="0" value={value || ""} onChange={e => set(Number(e.target.value))} /></label>
  );
  return (
    <div className="afford">
      <div>
        <h2>Find homes you can afford</h2>
        <p className="muted">Enter three numbers for a quick estimate.</p>
        {field("Yearly income ($)", income, setIncome)}
        {field("Monthly debts ($)", debts, setDebts)}
        {field("Down payment ($)", down, setDown)}
      </div>
      <div className="result">
        <p>Estimated home price</p>
        <strong>{usd(max)}</strong>
        <p>{usd(monthly)} a month toward your loan</p>
        <a className="btn" href={`#/homes?type=buy&max=${Math.round(max)}`}>See {fits} {fits === 1 ? "home" : "homes"} in range</a>
        <small>Assumes 36% of income for debts, a 30-year loan at 6.5%. Excludes taxes and insurance. Not a loan offer.</small>
      </div>
    </div>
  );
}

const services = [
  ["home", "Buy a home", "Compare prices and space, then tour the ones that fit.", "Browse homes", "#/homes?type=buy"],
  ["key", "Rent a home", "See monthly prices upfront and request a viewing.", "Find rentals", "#/homes?type=rent"],
  ["tag", "Sell a home", "Tell us about your property and plan the next step.", "Talk to us", "#/contact"],
];

function Home({ homes, status, ...p }) {
  return (
    <>
      <section className="hero">
        <img src="/photos/hero-1.jpg" alt="" />
        <div className="wrap">
          <h1>Homes. Rentals.<br />Tours.</h1>
          <SearchBox />
        </div>
      </section>

      <section className="wrap sec">
        <div className="head"><h2>Homes for you</h2><a href="#/homes">See all</a></div>
        {status && status !== LOADING && <><p className="muted">{status}</p><Retry /></>}
        <div className="rail">{status === LOADING && <Skeletons />}{homes.map(h => <Card key={h.id} h={h} {...p} />)}</div>
      </section>

      <section className="wrap sec"><Afford homes={homes} /></section>

      <section className="soft">
        <div className="wrap sec three">{services.map(([icon, title, text, cta, href]) => (
          <div className="service" key={title}>
            <span><Icon n={icon} /></span>
            <h3>{title}</h3>
            <p className="muted">{text}</p>
            <a className="btn ghost" href={href}>{cta}</a>
          </div>
        ))}</div>
      </section>

      <section className="wrap sec">
        <h2>Explore by city</h2>
        <div className="cities">{homes.map(h => (
          <a key={h.id} href={`#/homes?q=${encodeURIComponent(h.place)}`}>
            <img src={h.images[0]} alt="" loading="lazy" /><span>{h.place}</span>
          </a>
        ))}</div>
      </section>
    </>
  );
}

function Homes({ homes, status, params, ...p }) {
  const [type, setType] = useState(params.get("type") || "all");
  const [q, setQ] = useState(params.get("q") || "");
  const [beds, setBeds] = useState(0);
  const [sort, setSort] = useState("new");
  const [max, setMax] = useState(Number(params.get("max")) || 0);
  const only = params.get("saved");
  const list = homes.filter(h =>
    (type === "all" || h.rent === (type === "rent")) && h.beds >= beds && (!max || h.amount <= max) &&
    h.title.toLowerCase().includes(q.toLowerCase()) && (!only || p.saved.includes(h.id)));
  if (sort !== "new") list.sort((a, b) => (sort === "low" ? a.amount - b.amount : b.amount - a.amount));
  return (
    <section className="wrap sec page">
      <h1>{only ? "Saved homes" : "Search homes"}</h1>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="City, state or home type" aria-label="Search" />
      <div className="chips">
        <select value={type} onChange={e => { setType(e.target.value); setMax(0); }} aria-label="Buy or rent"><option value="all">Buy or rent</option><option value="buy">For sale</option><option value="rent">For rent</option></select>
        <select value={beds} onChange={e => setBeds(+e.target.value)} aria-label="Bedrooms">{[0, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n ? `${n}+ beds` : "Beds"}</option>)}</select>
        <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort"><option value="new">Newest</option><option value="low">Lowest price</option><option value="high">Highest price</option></select>
        {max > 0 && <button onClick={() => setMax(0)}>Under {usd(max)} ✕</button>}
      </div>
      <p className="muted" role="status">{status || `${list.length} ${list.length === 1 ? "result" : "results"}`}</p>
      {status && status !== LOADING && <Retry />}
      <div className="grid">{status === LOADING && <Skeletons count={6} />}{list.map(h => <Card key={h.id} h={h} {...p} />)}</div>
    </section>
  );
}

function Mortgage({ price }) {
  const [down, setDown] = useState(20);
  const [rate, setRate] = useState(6.5);
  const loan = price * (1 - down / 100), r = rate / 1200, n = 360;
  const monthly = r ? (loan * r) / (1 - (1 + r) ** -n) : loan / n;
  return (
    <div className="panel">
      <h3>Estimated monthly payment</h3>
      <p className="big">{usd(monthly)}</p>
      <label>Down payment: {down}% ({usd(price * down / 100)})<input type="range" min="5" max="60" step="5" value={down} onChange={e => setDown(+e.target.value)} /></label>
      <label>Interest rate: {rate}%<input type="range" min="3" max="10" step="0.25" value={rate} onChange={e => setRate(+e.target.value)} /></label>
      <p className="muted">30-year loan, principal and interest only. Example rate, not an offer.</p>
    </div>
  );
}

function TourForm({ subject }) {
  const send = e => {
    e.preventDefault();
    const d = new FormData(e.target);
    const body = `Name: ${d.get("name")}\nPreferred date: ${d.get("date")}\n\n${d.get("note")}`;
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
  return (
    <form className="panel" id="tour" onSubmit={send}>
      <h3>Request a tour</h3>
      <input name="name" placeholder="Your name" aria-label="Your name" required />
      <input name="date" type="date" aria-label="Preferred date" required />
      <textarea name="note" rows="3" placeholder="Anything we should know?" aria-label="Message" />
      <button className="btn">Send request</button>
      <p className="muted">Opens your email app.</p>
    </form>
  );
}

function Detail({ h, saved, toggle }) {
  const on = saved.includes(h.id);
  return (
    <article className="wrap sec page">
      <a className="back" href="#/homes">← Back to search</a>
      <div className="photos">{h.images.map((src, i) => <img key={src} src={src} alt={i ? "" : h.title} />)}</div>
      <p className="muted">Swipe for more photos.{h.stock && " Illustrative photography."}</p>
      <div className="cols">
        <div>
          <p className="status">{h.rent ? "For rent" : "For sale"}</p>
          <h1>{h.price}</h1>
          <p className="specs">{specs(h)}</p>
          <p>{h.name}, {h.place}</p>
          <button className="btn ghost" onClick={() => toggle(h.id)}>{on ? "Saved ✓" : "Save home"}</button>
          <h3>About this home</h3>
          <p>{h.about}</p>
          {!h.rent && <Mortgage price={h.amount} />}
        </div>
        <TourForm subject={`Tour request: ${h.title}`} />
      </div>
    </article>
  );
}

const About = () => (
  <section className="wrap sec page">
    <h1>About {BRAND}</h1>
    <img className="wide" src={photo("exterior", 1)} alt="A modern house" />
    <p>{BRAND} is a concept brokerage showing how a clear, modern home search can work.</p>
  </section>
);

const Contact = () => (
  <section className="wrap sec page narrow">
    <h1>Talk to us</h1>
    <p className="muted">Buying, renting or selling, tell us what you need.</p>
    <TourForm subject="Website enquiry" />
  </section>
);

function readSaved() {
  try { return JSON.parse(localStorage.getItem("saved")) || []; } catch { return []; }
}

export default function App() {
  const [raw, setRaw] = useState(readCache);
  const [status, setStatus] = useState(() => (readCache().length ? "" : LOADING));
  const [hash, setHash] = useState(location.hash);
  const [menu, setMenu] = useState(false);
  const [saved, setSaved] = useState(readSaved);

  useEffect(() => {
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

  useEffect(() => {
    const go = () => { setHash(location.hash); setMenu(false); window.scrollTo({ top: 0, behavior: "instant" }); document.getElementById("main")?.focus({ preventScroll: true }); };
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);

  useEffect(() => {
    const home = !hash || hash === "#/";
    const heading = !home && document.querySelector("main h1")?.textContent;
    document.title = `${heading || "Homes across the US"} | ${BRAND}`;
  }, [hash, raw]);

  useEffect(() => {
    const esc = e => { if (e.key === "Escape") setMenu(false); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  const homes = raw.map((h, i) => ({
    ...h,
    stock: !h.own.length,
    images: h.own.length ? h.own : ["exterior", "living", "kitchen", "bedroom"].map(n => photo(n, i)),
  }));
  const toggle = id => {
    const next = saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id];
    setSaved(next);
    try { localStorage.setItem("saved", JSON.stringify(next)); } catch { /* private mode */ }
  };
  const p = { homes, status, saved, toggle };

  const [path, query = ""] = hash.replace(/^#/, "").split("?");
  const one = path.startsWith("/home/") && homes.find(h => h.id === path.split("/")[2]);
  let view;
  if (path === "/homes") view = <Homes key={hash} params={new URLSearchParams(query)} {...p} />;
  else if (path.startsWith("/home/")) view = one ? <Detail key={one.id} h={one} {...p} /> : <p className="wrap sec page">{status || "Home not found."}</p>;
  else if (path === "/about") view = <About />;
  else if (path === "/contact") view = <Contact />;
  else if (!path || path === "/") view = <Home {...p} />;
  else if (pages[path]) view = <Legal path={path} />;
  else view = <NotFound />;
  const links = [["Buy", "#/homes?type=buy"], ["Rent", "#/homes?type=rent"], ["Sell", "#/contact"], ["About", "#/about"]];

  return (
    <>
      <button className="skip" onClick={() => document.getElementById("main").focus()}>Skip to content</button>
      <header>
        <a className="logo" href="#/"><Icon n="home" />{BRAND}</a>
        <nav className={menu ? "open" : ""}>{links.map(([t, href]) => <a key={t} href={href} onClick={() => setMenu(false)}>{t}</a>)}</nav>
        <a className="btn small" href="#/contact">Contact</a>
      </header>
      <main id="main" tabIndex={-1}>{view}</main>
      <footer>
        <div className="wrap">
          <div className="foot">{links.map(([t, href]) => <a key={t} href={href}>{t}</a>)}<a href="#/contact">Contact</a><a href="#/homes?saved=1">Saved homes</a></div>
          <div className="foot legal">{Object.entries(pages).map(([path, [title]]) => <a key={path} href={`#${path}`}>{title}</a>)}</div>
          <p>Equal Housing Opportunity.</p>
          <p>Demonstration project. {BRAND} and its listings are fictional. Stock photography from Pixabay.</p>
          <b>© 2027 {BRAND}</b>
        </div>
      </footer>
      <div className="tabbar">
        <a href="#/homes"><Icon n="search" />Search</a>
        <a href="#/homes?saved=1"><Icon n="heart" />Saved ({saved.length})</a>
        <a href="#/contact"><Icon n="tour" />Tour</a>
        <button onClick={() => setMenu(!menu)} aria-expanded={menu}><Icon n="menu" />Menu</button>
      </div>
    </>
  );
}
