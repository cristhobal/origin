import { defineMiddleware } from "astro:middleware";
import { createI18n } from "@/i18n/context";
import { LOCALE_HEADERS } from "@/i18n/locale";

/** Resuelve el idioma de cada visita; páginas y componentes lo leen de `Astro.locals.i18n`. */
export const onRequest = defineMiddleware(async ({ locals, request }, next) => {
  locals.i18n = createI18n(request.headers);
  const response = await next();

  // La CDN guarda una copia por idioma detectado, para no servirle a una visita
  // la página de otra. No usar una cookie aquí: Vercel no guarda nada que varíe
  // con ella.
  if (response.headers.get("content-type")?.startsWith("text/html")) {
    response.headers.append("Vary", LOCALE_HEADERS);
  }
  return response;
});
