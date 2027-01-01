// Links inside our own pages.
const here = (a) => new URL(a.href, window.location.href);

export const pathOf = (a) => here(a).pathname;
export const pathWithQuery = (a) => here(a).pathname + here(a).search;
export const replaceUrl = (url) => window.history.replaceState(null, "", url.pathname + url.search + url.hash);
