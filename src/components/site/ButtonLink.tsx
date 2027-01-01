import Link from "next/link";

const VARIANTS = {
  solid: "bg-primary text-white hover:bg-primary-dark",
  gold: "bg-secondary text-[#1c2a23] hover:bg-secondary-light",
  outline: "border border-current hover:bg-white/10",
};

export const buttonClass = (variant: keyof typeof VARIANTS = "solid") =>
  `inline-flex min-h-12 items-center justify-center rounded-lg px-6 py-3 text-base font-semibold transition-colors ${VARIANTS[variant]}`;

export function ButtonLink({
  href,
  variant,
  children,
}: {
  href: string;
  variant?: keyof typeof VARIANTS;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={buttonClass(variant)}>
      {children}
    </Link>
  );
}

/** A quiet text link; the line under it is the hover effect. */
export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="font-semibold underline decoration-secondary decoration-2 underline-offset-8 transition-colors hover:decoration-current"
    >
      {children}
    </Link>
  );
}
