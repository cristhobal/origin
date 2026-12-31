import { dictionaries } from "./dictionaries";
import { detectLocale, LOCALE_PARAM, toLocale, type Locale } from "./locale";
import { createTranslator, type Translate } from "./translator";

export interface I18n {
  locale: Locale;
  /** El idioma viene en la URL; si no, se detectó por las cabeceras. */
  isExplicit: boolean;
  t: Translate;
  /**
   * Para textos cuya clave depende de los datos (repos, cargos, estudios): si
   * no tiene traducción, muestra el texto original.
   */
  tData: (key: string, original: string) => string;
  /** Enlace interno que conserva el idioma elegido. */
  href: (path: string) => string;
}

export function createI18n(url: URL, headers: Headers): I18n {
  const chosen = toLocale(url.searchParams.get(LOCALE_PARAM));
  const locale = chosen ?? detectLocale(headers);
  const dictionary: Record<string, string> = dictionaries[locale];

  return {
    locale,
    isExplicit: chosen !== null,
    t: createTranslator(dictionaries[locale]),
    tData: (key, original) => dictionary[key] ?? original,
    href: (path) => (chosen ? `${path}?${LOCALE_PARAM}=${chosen}` : path),
  };
}
