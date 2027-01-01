const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Makes visitor input safe to place inside HTML (text or a quoted attribute). */
export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (c) => ENTITIES[c]);

/** Mail headers are one line: line breaks in a subject are removed. */
export const oneLine = (value: string) => value.replace(/[\r\n]+/g, " ").trim();
