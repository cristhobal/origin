import { defineMiddleware } from "astro:middleware";
import { createI18n } from "@/i18n/context";
import { LOCALE_HEADERS } from "@/i18n/locale";

/** Resuelve el idioma de cada visita; páginas y componentes lo leen de `Astro.locals.i18n`. */
export const onRequest = defineMiddleware(async ({ locals, request, url }, next) => {
  locals.i18n = createI18n(url, request.headers);
  const response = await next();

  // La CDN guarda una copia por idioma detectado, para no servirle a una visita
  // la página de otra. Con el idioma en la URL no hace falta: ya son direcciones
  // distintas. No usar una cookie aquí: Vercel no guarda nada que varíe con ella.
  const isPage = response.headers.get("content-type")?.startsWith("text/html");
  if (isPage && !locals.i18n.isExplicit) {
    response.headers.append("Vary", LOCALE_HEADERS);
  }
  return response;
});
