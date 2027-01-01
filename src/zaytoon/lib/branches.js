export const brandName = (e) => e.brand ?? e.name;

export function branchPlace(e, t, a) {
  let n = t.find((o) => o.main)?.slug ?? e,
    r = a.branch && t.some((o) => o.slug === a.branch) ? a.branch : null;
  return t.length < 2 || e !== n || a.preview || a.table ? (r ?? e) : r;
}

export const branchCount = (e) => ({
  ar: e === 1 ? "فرع واحد" : e === 2 ? "فرعين" : `${e} ${e < 11 ? "فروع" : "فرع"}`,
  en: e === 1 ? "1 branch" : `${e} branches`,
});

export const branchName = (e, t) => e.part || (t === "ar" ? `الفرع ${e.no}` : `Branch ${e.no}`);
