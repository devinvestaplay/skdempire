import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  theme?: "light" | "dark";
  className?: string;
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = "left",
  theme = "light",
  className,
}: SectionHeadingProps) {
  const isCenter = align === "center";
  const isDark = theme === "dark";

  return (
    <div
      className={cn(
        "max-w-2xl",
        isCenter && "mx-auto text-center",
        className
      )}
    >
      {eyebrow && (
        <p
          className={cn(
            "mb-3 text-xs font-medium uppercase tracking-[0.22em]",
            isDark ? "text-accent-gold" : "text-accent-gold"
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        id={id}
        className={cn(
          "font-editorial text-[length:var(--font-h2)] font-normal leading-[1.12] tracking-[-0.01em] break-words",
          isDark ? "text-text-on-dark" : "text-text-primary"
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-4 text-[length:var(--font-body)] leading-relaxed",
            isDark ? "text-text-muted-on-dark" : "text-text-secondary"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
