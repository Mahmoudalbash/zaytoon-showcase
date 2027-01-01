import { notFound } from "next/navigation";

// Any address nobody knows: the site's own "not found", with the site's own look.
export default function Rest() {
  notFound();
}
