"use client";
// Links to the same page in each enabled language.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";

type Option = { code: string; label: string };

export function LanguageSwitcher({
  current,
  options,
  label,
}: {
  current: string;
  options: Option[];
  label: string;
}) {
  const pathname = usePathname() ?? `/${current}`;
  const rest = pathname.split("/").slice(2).join("/");
  if (options.length < 2) return null;
  return (
    <nav className="lang-switcher" aria-label={label}>
      <Icon name="globe" size={22} />
      {options.map((o) => (
        <Link
          key={o.code}
          href={`/${o.code}${rest ? `/${rest}` : ""}`}
          lang={o.code}
          hrefLang={o.code}
          aria-current={o.code === current ? "true" : undefined}
          className={o.code === current ? "active" : undefined}
        >
          {o.label}
        </Link>
      ))}
    </nav>
  );
}
