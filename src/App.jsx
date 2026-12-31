import { useEffect, useRef, useState } from "react";
import "./index.css";

const API = "https://public-api.wordpress.com/wp/v2/sites/lekkinest.wordpress.com/pages?_embed&per_page=100";
// Add your WhatsApp number with country code, digits only, e.g. "2348012345678"
const WHATSAPP = "";

const textOf = html => new DOMParser().parseFromString(html, "text/html").body.textContent.trim();

function toProperty(page) {
  const title = textOf(page.title.rendered);
  const body = textOf(page.content.rendered);
  const price = body.match(/₦[\d,]+(\/year)?/)?.[0];
  if (!price) return null; // skips ordinary pages such as About
  return {
    id: page.id,
    title,
    price,
    about: body.replace(price, "").replace(/^[.\s]+/, ""),
    deal: /\/year|rent/i.test(body) ? "Rent" : "Sale",
    area: title.split(" in ")[1] || "Lagos",
    beds: title.match(/(\d+)-Bedroom/i)?.[1],
    image: page._embedded?.["wp:featuredmedia"]?.[0]?.source_url,
  };
}

const enquiry = p =>
  `https://wa.me/${WHATSAPP}?text=` +
  encodeURIComponent(p ? `Hello LekkiNest, I'm interested in the ${p.title} (${p.price}).` : "Hello LekkiNest, I'm looking for a home.");

const Photo = ({ src, alt = "" }) =>
  src ? <img className="photo" src={src} alt={alt} loading="lazy" /> : <div className="photo empty" />;

function Reveal({ children, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.disconnect();
      }
    }, { threshold: 0.12 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className}`}>{children}</div>;
}

export default function App() {
  const [homes, setHomes] = useState([]);
  const [status, setStatus] = useState("Loading residences…");
  const [deal, setDeal] = useState("All");
  const [query, setQuery] = useState("");
  const [slide, setSlide] = useState(0);
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    fetch(API)
      .then(r => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(data => {
        setHomes(data.map(toProperty).filter(Boolean));
        setStatus("");
      })
      .catch(() => setStatus("We could not load the listings. Please refresh."));
  }, []);

  useEffect(() => {
    if (homes.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setSlide(s => (s + 1) % homes.length), 6000);
    return () => clearInterval(t);
  }, [homes.length]);

  // The phone's back button closes the property view
  useEffect(() => {
    const sync = () => setOpenId(Number(location.hash.replace("#home-", "")) || null);
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const open = homes.find(h => h.id === openId);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const shown = homes.filter(h =>
    (deal === "All" || h.deal === deal) &&
    `${h.title} ${h.about}`.toLowerCase().includes(query.toLowerCase())
  );
  const featured = homes[slide];
  const toList = () => document.getElementById("homes").scrollIntoView({ behavior: "smooth" });

  return (
    <>
      <header className="nav">
        <span className="logo">LEKKI<b>NEST</b></span>
        <a href={enquiry()} target="_blank" rel="noreferrer">Enquire</a>
      </header>

      <section className="hero">
        {homes.map((h, i) => (
          <div key={h.id} className={`slide ${i === slide ? "on" : ""}`}><Photo src={h.image} /></div>
        ))}
        <div className="shade" />
        <div className="hero-text">
          <p className="kicker">Lagos residences</p>
          <h1>Come home to <em>extraordinary</em></h1>
          <form className="search" onSubmit={e => { e.preventDefault(); toList(); }}>
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Lekki, Yaba, Ajah…" aria-label="Search by area" />
            <button>Search</button>
          </form>
        </div>
        {featured && (
          <a className="featured" href={`#home-${featured.id}`}>
            <span>{featured.title}</span>
            <small>{featured.price} · View residence →</small>
          </a>
        )}
        <div className="dots">{homes.map((h, i) => (
          <button key={h.id} className={i === slide ? "on" : ""} onClick={() => setSlide(i)} aria-label={`Show ${h.title}`} />
        ))}</div>
      </section>

      <section className="listings" id="homes">
        <p className="kicker">The collection</p>
        <h2>Your next move</h2>
        <div className="tabs">{["All", "Rent", "Sale"].map(d => (
          <button key={d} className={d === deal ? "on" : ""} onClick={() => setDeal(d)}>
            {d === "All" ? "All homes" : `For ${d.toLowerCase()}`}
          </button>
        ))}</div>
        {status && <p className="note">{status}</p>}
        {!status && !shown.length && <p className="note">No homes match that search.</p>}
        <div className="grid">{shown.map(h => (
          <Reveal key={h.id}>
            <a className="card" href={`#home-${h.id}`}>
              <Photo src={h.image} alt={h.title} />
              <span className="tag">For {h.deal.toLowerCase()}</span>
              <div className="info">
                <h3>{h.area}</h3>
                <p>{h.beds ? `${h.beds} bedrooms` : h.title}</p>
                <strong>{h.price}</strong>
              </div>
            </a>
          </Reveal>
        ))}</div>
      </section>

      <section className="story">
        <Reveal>
          <p className="kicker">The LekkiNest way</p>
          <h2>Fewer listings.<br />Better homes.</h2>
          <p>Tell us how you want to live, and we will help you find the address that fits.</p>
          <a className="pill" href={enquiry()} target="_blank" rel="noreferrer">Start a conversation</a>
        </Reveal>
      </section>

      <footer>
        <span className="logo">LEKKI<b>NEST</b></span>
        <p>Demonstration project. Listings are fictional.</p>
      </footer>

      {open && (
        <div className="sheet" role="dialog" aria-modal="true" aria-label={open.title}>
          <a className="close" href="#homes" aria-label="Close">✕</a>
          <Photo src={open.image} alt={open.title} />
          <div className="sheet-body">
            <p className="kicker">For {open.deal.toLowerCase()} · {open.area}</p>
            <h2>{open.title}</h2>
            <p className="price">{open.price}</p>
            <p>{open.about}</p>
            <a className="pill gold" href={enquiry(open)} target="_blank" rel="noreferrer">Enquire on WhatsApp</a>
          </div>
        </div>
      )}
    </>
  );
}
