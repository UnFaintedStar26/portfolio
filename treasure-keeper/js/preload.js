/* Site addition (not part of the story's own code): once a page has loaded, fetch the pictures of every page its
   links lead to, so the next page's slide-in starts with its art already in memory. */
addEventListener("load", () => {
  const next = new Set([...document.querySelectorAll('a[href$=".html"]')].map((a) => a.href));
  const refresh = document.querySelector('meta[http-equiv="refresh"]');
  if (refresh) next.add(new URL(refresh.content.split("url=")[1], location.href).href);
  for (const url of next) {
    fetch(url)
      .then((r) => r.text())
      .then((html) => {
        for (const img of new DOMParser().parseFromString(html, "text/html").images) new Image().src = new URL(img.getAttribute("src"), url).href;
      })
      .catch(() => {});
  }
});
