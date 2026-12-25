import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Noto_Sans, Noto_Sans_Sinhala, Noto_Sans_Tamil } from "next/font/google";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { enabledLanguages, isEnabledLanguage } from "@/lib/config";
import { getDictionary, t } from "@/lib/i18n";
import "../globals.css";

// Fonts are downloaded at build time and served from our own site.
// The browser only downloads the letters a page actually uses.
const sinhala = Noto_Sans_Sinhala({
  subsets: ["sinhala"],
  variable: "--font-sinhala",
  display: "swap",
});
const tamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  variable: "--font-tamil",
  display: "swap",
  preload: false,
});
const latin = Noto_Sans({
  subsets: ["latin"],
  variable: "--font-latin",
  display: "swap",
  preload: false,
});

export async function generateStaticParams() {
  return enabledLanguages.map((l) => ({ lang: l.code }));
}

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: { default: dict.site.name, template: `%s | ${dict.site.name}` },
    description: dict.site.tagline,
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1f5fa8",
};

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const code = await lang();
  if (!isEnabledLanguage(code)) notFound();
  const dict = await getDictionary();

  return (
    <html
      lang={code}
      className={`${sinhala.variable} ${tamil.variable} ${latin.variable}`}
      data-scroll-behavior="smooth"
    >
      <body>
        <header className="site-header">
          <Link href={`/${code}`} className="site-name">
            {dict.site.name}
          </Link>
          <LanguageSwitcher
            current={code}
            label={dict.language.label}
            options={enabledLanguages.map((l) => ({ code: l.code, label: t(dict, l.nameKey) }))}
          />
        </header>
        <main className="page">{children}</main>
      </body>
    </html>
  );
}
