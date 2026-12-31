import { dictionaries } from "./dictionaries";
import { detectLocale, type Locale } from "./locale";
import { createTranslator, type Translate } from "./translator";

export interface I18n {
  locale: Locale;
  t: Translate;
  /**
   * Para textos cuya clave depende de los datos (repos, cargos, estudios): si
   * no tiene traducción, muestra el texto original.
   */
  tData: (key: string, original: string) => string;
}

export function createI18n(headers: Headers): I18n {
  const locale = detectLocale(headers);
  const dictionary: Record<string, string> = dictionaries[locale];

  return {
    locale,
    t: createTranslator(dictionaries[locale]),
    tData: (key, original) => dictionary[key] ?? original,
  };
}
