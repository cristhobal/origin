import type { Locale } from "../locale";
import type { Dictionary } from "../translator";
import { en } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { hi } from "./hi";
import { zh } from "./zh";

/** Solo se usan en el servidor: al navegador llega la página ya traducida. */
export const dictionaries: Record<Locale, Dictionary> = { en, es, fr, zh, hi };
