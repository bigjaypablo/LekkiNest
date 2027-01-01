export const currentUrl = () => location.pathname + location.search;

export function navigate(to) {
  history.pushState(null, "", to);
  dispatchEvent(new PopStateEvent("popstate"));
}

// Old shared links such as /#/homes still work
if (location.hash.startsWith("#/")) history.replaceState(null, "", location.hash.slice(1));

document.addEventListener("click", e => {
  const a = e.target.closest("a");
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
  if (a.origin !== location.origin || a.getAttribute("href").startsWith("#")) return;
  e.preventDefault();
  navigate(a.pathname + a.search);
});
