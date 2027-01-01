import type { ReactNode } from "react";
import "./style.css";
import { AppRoot } from "./AppRoot";

/** Every page of the restaurant platform sits in this. Its look comes from style.css alone. */
export default function Frame({ children }: { children: ReactNode }) {
  return <AppRoot>{children}</AppRoot>;
}
