import Link from "next/link";

export function SectionHeading({
  eyebrow,
  title,
  description,
  actionHref,
  actionLabel,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={align === "center" ? "text-center" : "flex flex-col gap-4 md:flex-row md:items-end md:justify-between"}>
      <div className={align === "center" ? "mx-auto max-w-2xl" : "max-w-2xl"}>
        {eyebrow && <p className="label mb-4">{eyebrow}</p>}
        <h2 className="editorial-title text-4xl md:text-5xl lg:text-6xl text-foreground">{title}</h2>
        {description && <p className="mt-5 text-sm md:text-base leading-7 text-muted max-w-xl mx-auto md:mx-0" style={align === "center" ? { marginLeft: "auto", marginRight: "auto" } : undefined}>{description}</p>}
      </div>
      {actionHref && actionLabel && (
        <Link href={actionHref} className="link-underline text-xs tracking-[0.14em] uppercase text-foreground shrink-0">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
