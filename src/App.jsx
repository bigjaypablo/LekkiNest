import { useEffect, useState } from "react";
import "./index.css";

const API = "https://public-api.wordpress.com/wp/v2/sites/lekkinest.wordpress.com/pages?_embed&per_page=100";
// Your WhatsApp number with country code, digits only, e.g. "2348012345678"
const WHATSAPP = "";

const textOf = html => new DOMParser().parseFromString(html, "text/html").body.textContent.trim();
const wa = msg => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
const photo = (name, i) => `/photos/${name}-${(i % 6) + 1}.jpg`;
const naira = n => "₦" + n.toLocaleString("en-NG");

function toHome(page, i) {
  const title = textOf(page.title.rendered);
  const body = textOf(page.content.rendered);
  const match = body.match(/₦([\d,]+)(\/year)?/);
  if (!match) return null; // ordinary pages are not listings
  const doc = new DOMParser().parseFromString(page.content.rendered, "text/html");
  const own = [page._embedded?.["wp:featuredmedia"]?.[0]?.source_url, ...[...doc.images].map(x => x.src)].filter(Boolean);
  return {
    id: String(page.id),
    title,
    amount: Number(match[1].replace(/,/g, "")),
    price: match[0],
    about: body.replace(match[0], "").replace(/^[.\s]+/, ""),
    deal: match[2] || /\brent\b/i.test(body) ? "Rent" : "Sale",
    area: title.split(" in ")[1] || "Lagos",
    beds: Number(title.match(/(\d+)-Bedroom/i)?.[1] || 0),
    // Your WordPress photos come first; stock photos fill the gaps
    images: own.length ? own : ["exterior", "living", "kitchen", "bedroom"].map(n => photo(n, i)),
    stock: !own.length,
  };
}

const Card = ({ h }) => (
  <a className="card" href={`#/property/${h.id}`}>
    <div className="frame"><img src={h.images[0]} alt={h.title} loading="lazy" /><span>For {h.deal.toLowerCase()}</span></div>
    <div className="card-body">
      <strong>{h.price}</strong>
      <h3>{h.title}</h3>
      <p>{h.area}, Lagos{h.beds ? ` · ${h.beds} bedrooms` : ""}</p>
    </div>
  </a>
);

const Cta = () => (
  <section className="cta">
    <h2>Looking for something specific?</h2>
    <p>Tell us your area and budget and we will help you search.</p>
    <a className="btn light" href="#/contact">Contact us</a>
  </section>
);

function Home({ homes, status }) {
  const [deal, setDeal] = useState("");
  const [area, setArea] = useState("");
  const areas = [...new Set(homes.map(h => h.area))];
  const search = e => {
    e.preventDefault();
    location.hash = `/properties?${new URLSearchParams({ deal, area })}`;
  };
  return (
    <>
      <section className="hero" style={{ backgroundImage: `linear-gradient(#0006,#0008),url(${photo("exterior", 3)})` }}>
        <div className="wrap">
          <h1>Find a home that fits your life in Lagos</h1>
          <p>Homes for rent and for sale in Lekki, Ajah, Yaba and beyond.</p>
          <form className="search" onSubmit={search}>
            <label>I want to
              <select value={deal} onChange={e => setDeal(e.target.value)}>
                <option value="">Rent or buy</option><option value="Rent">Rent</option><option value="Sale">Buy</option>
              </select>
            </label>
            <label>Area
              <select value={area} onChange={e => setArea(e.target.value)}>
                <option value="">All areas</option>{areas.map(a => <option key={a}>{a}</option>)}
              </select>
            </label>
            <button className="btn">Search</button>
          </form>
        </div>
      </section>

      <section className="wrap section">
        <div className="head"><h2>Featured properties</h2><a href="#/properties">View all →</a></div>
        {status && <p>{status}</p>}
        <div className="grid">{homes.slice(0, 3).map(h => <Card key={h.id} h={h} />)}</div>
      </section>

      <section className="wrap section">
        <h2>Explore by area</h2>
        <div className="areas">{areas.map((a, i) => (
          <a key={a} href={`#/properties?area=${encodeURIComponent(a)}`} style={{ backgroundImage: `linear-gradient(transparent,#000a),url(${photo("exterior", i)})` }}>{a}</a>
        ))}</div>
      </section>

      <section className="band">
        <div className="wrap section split">
          <img src={photo("living", 4)} alt="A furnished living room" loading="lazy" />
          <div>
            <h2>A simpler way to house-hunt</h2>
            <ul>
              <li><b>Clear prices</b>Every listing shows its price upfront.</li>
              <li><b>Easy to compare</b>Filter by area, bedrooms and budget.</li>
              <li><b>Direct enquiries</b>Message us about any property in one tap.</li>
            </ul>
          </div>
        </div>
      </section>
      <Cta />
    </>
  );
}

function Properties({ homes, status, params }) {
  const [f, setF] = useState({ deal: params.get("deal") || "", area: params.get("area") || "", beds: "", max: "", sort: "" });
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const list = homes.filter(h =>
    (!f.deal || h.deal === f.deal) && (!f.area || h.area === f.area) &&
    (!f.beds || h.beds >= +f.beds) && (!f.max || h.amount <= +f.max));
  if (f.sort) list.sort((a, b) => (f.sort === "low" ? a.amount - b.amount : b.amount - a.amount));
  const budgets = f.deal === "Sale" ? [50e6, 100e6, 200e6] : f.deal === "Rent" ? [2e6, 5e6, 10e6] : [];
  return (
    <section className="wrap section page">
      <h1>Properties</h1>
      <div className="filters">
        <select aria-label="Rent or sale" value={f.deal} onChange={e => setF({ ...f, deal: e.target.value, max: "" })}>
          <option value="">Rent and sale</option><option value="Rent">For rent</option><option value="Sale">For sale</option>
        </select>
        <select aria-label="Area" value={f.area} onChange={set("area")}>
          <option value="">All areas</option>{[...new Set(homes.map(h => h.area))].map(a => <option key={a}>{a}</option>)}
        </select>
        <select aria-label="Bedrooms" value={f.beds} onChange={set("beds")}>
          <option value="">Any bedrooms</option>{[1, 2, 3, 4].map(n => <option key={n} value={n}>{n}+ bedrooms</option>)}
        </select>
        <select aria-label="Budget" value={f.max} onChange={set("max")} disabled={!budgets.length}>
          <option value="">{budgets.length ? "Any price" : "Price"}</option>{budgets.map(n => <option key={n} value={n}>Up to {naira(n)}</option>)}
        </select>
        <select aria-label="Sort" value={f.sort} onChange={set("sort")}>
          <option value="">Default order</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
        </select>
      </div>
      <p className="muted">{status || `${list.length} ${list.length === 1 ? "property" : "properties"}`}</p>
      <div className="grid">{list.map(h => <Card key={h.id} h={h} />)}</div>
    </section>
  );
}

function Detail({ h }) {
  const [main, setMain] = useState(0);
  return (
    <section className="wrap section page">
      <a href="#/properties">← All properties</a>
      <div className="detail">
        <div>
          <img className="main" src={h.images[main]} alt={h.title} />
          <div className="thumbs">{h.images.map((src, i) => (
            <button key={i} className={i === main ? "on" : ""} onClick={() => setMain(i)} aria-label={`Photo ${i + 1}`}><img src={src} alt="" /></button>
          ))}</div>
          {h.stock && <p className="muted">Illustrative photos, not of this property.</p>}
        </div>
        <aside>
          <p className="muted">For {h.deal.toLowerCase()} · {h.area}, Lagos</p>
          <h1>{h.title}</h1>
          <p className="price">{h.price}</p>
          <div className="facts">
            {h.beds > 0 && <span><b>{h.beds}</b>Bedrooms</span>}
            <span><b>{h.area}</b>Area</span>
            <span><b>{h.deal}</b>Listing type</span>
          </div>
          <p>{h.about}</p>
          <a className="btn full" target="_blank" rel="noreferrer" href={wa(`Hello LekkiNest, I'm interested in the ${h.title} (${h.price}).`)}>Enquire on WhatsApp</a>
        </aside>
      </div>
    </section>
  );
}

const About = () => (
  <>
    <section className="wrap section page split">
      <img src={photo("kitchen", 1)} alt="A modern kitchen" />
      <div>
        <h1>About LekkiNest</h1>
        <p>LekkiNest is a concept property agency built to make finding a home in Lagos clearer and less stressful.</p>
        <p>Browse with prices shown upfront, narrow your search, and ask about the homes you like.</p>
      </div>
    </section>
    <Cta />
  </>
);

function Contact() {
  const send = e => {
    e.preventDefault();
    const d = new FormData(e.target);
    window.open(wa(`Hello LekkiNest, I'm ${d.get("name")}. ${d.get("message")}`), "_blank");
  };
  return (
    <section className="wrap section page">
      <h1>Contact us</h1>
      <p>Send your enquiry and we will continue on WhatsApp.</p>
      <form className="contact" onSubmit={send}>
        <label>Your name<input name="name" required /></label>
        <label>What are you looking for?<textarea name="message" rows="5" required /></label>
        <button className="btn">Send on WhatsApp</button>
      </form>
    </section>
  );
}

export default function App() {
  const [homes, setHomes] = useState([]);
  const [status, setStatus] = useState("Loading properties…");
  const [hash, setHash] = useState(location.hash);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    fetch(API)
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(d => { setHomes(d.map(toHome).filter(Boolean).map((h, i) => (h.stock ? { ...h, images: ["exterior", "living", "kitchen", "bedroom"].map(n => photo(n, i)) } : h))); setStatus(""); })
      .catch(() => setStatus("We could not load the properties. Please refresh."));
  }, []);

  useEffect(() => {
    const go = () => { setHash(location.hash); setMenu(false); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);

  const [path, query = ""] = hash.replace(/^#/, "").split("?");
  const home = path.startsWith("/property/") && homes.find(h => h.id === path.split("/")[2]);
  let view;
  if (path === "/properties") view = <Properties key={hash} homes={homes} status={status} params={new URLSearchParams(query)} />;
  else if (path.startsWith("/property/")) view = home ? <Detail key={home.id} h={home} /> : <p className="wrap section page">{status || "Property not found."}</p>;
  else if (path === "/about") view = <About />;
  else if (path === "/contact") view = <Contact />;
  else view = <Home homes={homes} status={status} />;

  return (
    <>
      <header>
        <div className="wrap bar">
          <a className="logo" href="#/">LekkiNest</a>
          <button className="menu" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Menu">{menu ? "✕" : "☰"}</button>
          <nav className={menu ? "open" : ""}>
            <a href="#/">Home</a><a href="#/properties">Properties</a><a href="#/about">About</a><a href="#/contact">Contact</a>
          </nav>
        </div>
      </header>
      <main>{view}</main>
      <footer>
        <div className="wrap">
          <b className="logo">LekkiNest</b>
          <p><a href="#/properties">Properties</a> · <a href="#/about">About</a> · <a href="#/contact">Contact</a></p>
          <p>Demonstration project. LekkiNest and its listings are fictional. Stock photos from Pixabay.</p>
        </div>
      </footer>
    </>
  );
}
