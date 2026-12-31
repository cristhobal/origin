export const LOCALES = ["en", "es", "fr", "zh", "hi"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

/** Nombre de cada idioma escrito en ese mismo idioma. */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  es: "Español",
  fr: "Français",
  zh: "中文",
  hi: "हिन्दी",
};

/** Parámetro de la URL con el idioma elegido en el menú: `/projects?lang=fr`. */
export const LOCALE_PARAM = "lang";

/**
 * Dónde recuerda el navegador el idioma elegido. No se reutiliza la clave
 * antigua (`portfolio-lang`) porque ahí se guardaba también el detectado.
 */
export const LOCALE_STORAGE_KEY = "portfolio-locale";

/** Cabeceras que deciden el idioma cuando no viene en la URL. */
export const LOCALE_HEADERS = "Accept-Language, X-Vercel-IP-Country";

const COUNTRIES: Partial<Record<Locale, string[]>> = {
  es: "ES AR BO CL CO CR CU DO EC GT HN MX NI PA PE PR PY SV UY VE".split(" "),
  fr: "FR MC BF BJ CD CG CI CM GA GN HT MG ML NE SN TG".split(" "),
  zh: "CN HK MO TW".split(" "),
  hi: ["IN"],
};

/** "es-CL" → "es"; `null` si el idioma no está disponible. */
export function toLocale(tag: string | null | undefined): Locale | null {
  const language = tag?.split("-")[0].toLowerCase();
  return LOCALES.find((locale) => locale === language) ?? null;
}

/** Etiquetas de Accept-Language, de más a menos preferida según su peso `q`. */
function parseAcceptLanguage(header: string | null) {
  return (header ?? "")
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((param) => param.trim().startsWith("q="));
      return { tag, weight: q ? Number(q.trim().slice(2)) || 0 : 1 };
    })
    .filter(({ tag, weight }) => tag && weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .map(({ tag }) => tag);
}

/**
 * Detecta el idioma de una visita que todavía no eligió ninguno:
 *   1. Los de su navegador, por preferencia.
 *   2. El del país desde el que se conecta.
 *   3. Inglés.
 */
export function detectLocale(headers: Headers): Locale {
  const country = headers.get("x-vercel-ip-country")?.toUpperCase();

  return (
    parseAcceptLanguage(headers.get("accept-language"))
      .map(toLocale)
      .find((locale) => locale !== null) ??
    LOCALES.find((locale) => country && COUNTRIES[locale]?.includes(country)) ??
    DEFAULT_LOCALE
  );
}
