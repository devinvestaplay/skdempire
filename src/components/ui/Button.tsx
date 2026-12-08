import Link from "next/link";
import { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "outline-dark" | "outline-light" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface BaseProps {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

interface LinkButtonProps extends BaseProps {
  href: string;
}

interface NativeButtonProps
  extends BaseProps,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className"> {
  href?: undefined;
}

export type ButtonProps = LinkButtonProps | NativeButtonProps;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-text-primary text-text-on-dark hover:bg-accent-gold hover:text-bg-dark border border-transparent",
  secondary:
    "bg-accent-gold text-bg-dark hover:bg-text-primary hover:text-text-on-dark border border-transparent",
  "outline-dark":
    "bg-transparent text-text-primary border border-text-primary/30 hover:border-text-primary hover:bg-text-primary hover:text-text-on-dark",
  "outline-light":
    "bg-transparent text-text-on-dark border border-text-on-dark/40 hover:border-text-on-dark hover:bg-text-on-dark hover:text-bg-dark",
  ghost:
    "bg-transparent text-current hover:text-accent-gold border border-transparent",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[44px] px-4 py-2 text-[clamp(0.6875rem,0.85vw,0.75rem)] tracking-[0.14em]",
  md: "min-h-[44px] px-4 py-2.5 sm:px-6 sm:py-3 text-[clamp(0.7rem,0.85vw,0.8125rem)] tracking-[0.15em]",
  lg: "min-h-[46px] px-5 py-3 sm:px-7 sm:py-3.5 text-[clamp(0.72rem,0.9vw,0.875rem)] tracking-[0.16em]",
};

export function Button(props: ButtonProps) {
  const {
    children,
    variant = "primary",
    size = "md",
    className,
    ...rest
  } = props;

  const classes = cn(
    "inline-flex max-w-full items-center justify-center gap-2 font-medium uppercase whitespace-normal text-center transition-colors duration-300 cursor-pointer",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className
  );

  if ("href" in props && props.href !== undefined) {
    return (
      <Link href={props.href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={(rest as NativeButtonProps).type ?? "button"}
      className={classes}
      {...(rest as Omit<NativeButtonProps, "children" | "variant" | "size" | "className">)}
    >
      {children}
    </button>
  );
}
