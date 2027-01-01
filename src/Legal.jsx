const UPDATED = "January 2027";

export const pages = {
  "/privacy": ["Privacy policy", [
    ["What we store", "Saved homes and a copy of recent listings are kept in your browser. Clearing your browser data removes them."],
    ["What you send us", "Tour requests open in your own email app. We receive only what you choose to send."],
    ["Other services", "Our hosting provider (Vercel), content provider (WordPress.com) and font provider (Google Fonts) may receive technical data such as your IP address."],
    ["Your choices", "Ask us to see or delete anything you have sent by using the contact page."],
  ]],
  "/terms": ["Terms of use", [
    ["Listings", "Prices, sizes and availability may change and should be confirmed before you rely on them."],
    ["Estimates", "Calculator results are examples only. They are not loan offers or financial advice."],
    ["Demonstration", "This is a demonstration site. The brokerage and listings are fictional and nothing here is an offer."],
  ]],
  "/fair-housing": ["Fair housing", [
    ["Our commitment", "Equal housing opportunity for everyone, without discrimination based on race, color, religion, sex, disability, familial status, national origin or any other protected characteristic."],
    ["Concerns", "Tell us through the contact page, or contact the U.S. Department of Housing and Urban Development (HUD)."],
  ]],
  "/accessibility": ["Accessibility", [
    ["Our aim", "We are working toward WCAG 2.1 level AA. This site has not yet had a formal audit."],
    ["Need help?", "If something is hard to use, tell us through the contact page and we will help another way."],
  ]],
};

export function Legal({ path }) {
  const [title, sections] = pages[path];
  return (
    <section className="wrap sec page narrow">
      <h1>{title}</h1>
      <p className="muted">Last updated {UPDATED}</p>
      {sections.map(([heading, text]) => (
        <div key={heading}><h3>{heading}</h3><p>{text}</p></div>
      ))}
    </section>
  );
}
