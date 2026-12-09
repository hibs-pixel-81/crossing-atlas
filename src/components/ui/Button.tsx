import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/** Figma: Button, Style=Dark | Green | Ghost. */
export type ButtonStyle = "dark" | "green" | "ghost";

const STYLES: Record<ButtonStyle, string> = {
  dark: "bg-ink-950 text-text-inverse hover:bg-ink-800",
  green: "bg-accent-default text-text-inverse hover:bg-forest-700/90",
  ghost: "bg-surface-page text-text-primary hover:bg-surface-sunken",
};

const BASE =
  "inline-flex h-14 items-center justify-center rounded-pill px-7 whitespace-nowrap font-display text-button font-bold transition-state press";

type CommonProps = { variant?: ButtonStyle; children: ReactNode; className?: string };

type ButtonLinkProps = CommonProps & Omit<ComponentProps<typeof Link>, "className">;

export function ButtonLink({ variant = "green", children, className, ...rest }: ButtonLinkProps) {
  return (
    <Link className={`${BASE} ${STYLES[variant]} ${className ?? ""}`} {...rest}>
      {children}
    </Link>
  );
}

type ButtonProps = CommonProps & Omit<ComponentProps<"button">, "className">;

export function Button({ variant = "green", children, className, type = "button", ...rest }: ButtonProps) {
  return (
    <button type={type} className={`${BASE} ${STYLES[variant]} ${className ?? ""}`} {...rest}>
      {children}
    </button>
  );
}
