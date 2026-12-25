import Link from "next/link";
import { lang } from "next/root-params";
import { defaultLanguage, isEnabledLanguage } from "@/lib/config";
import { loadDictionary } from "@/lib/i18n";

export default async function NotFound() {
  const requested = await lang();
  // An unknown language in the address must not break this page too.
  const code = isEnabledLanguage(requested) ? requested : defaultLanguage;
  const dict = loadDictionary(code);
  return (
    <>
      <h1>{dict.status.notFound}</h1>
      <Link href={`/${code}`} className="button">
        {dict.nav.home}
      </Link>
    </>
  );
}
