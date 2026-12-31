import { describe, it, expect } from "vitest";
import { createI18n } from "../context";
import { dictionaries } from "../dictionaries";
import { detectLocale } from "../locale";

const variables = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

// `npm run build` ejecuta estas pruebas: una traducción incompleta no se publica.
describe("dictionaries", () => {
  const { en, ...translations } = dictionaries;

  it.each(Object.entries(translations))("%s has the same keys as English", (_, dictionary) => {
    expect(Object.keys(dictionary).sort()).toEqual(Object.keys(en).sort());
  });

  it.each(Object.entries(translations))("%s keeps every text and variable", (_, dictionary) => {
    for (const [key, text] of Object.entries(dictionary)) {
      expect(text.trim(), key).not.toBe("");
      expect(variables(text), key).toEqual(variables(en[key as keyof typeof en]));
    }
  });
});

describe("detectLocale()", () => {
  const detect = (language?: string, country?: string) =>
    detectLocale(
      new Headers({
        ...(language && { "accept-language": language }),
        ...(country && { "x-vercel-ip-country": country }),
      }),
    );

  it.each([
    ["es-CL,es;q=0.9,en;q=0.8", undefined, "es"],
    ["zh-TW,zh;q=0.9", undefined, "zh"],
    ["en;q=0.5,fr;q=0.9", undefined, "fr"],
    ["pt-BR,pt;q=0.9,hi;q=0.5", "BR", "hi"],
    ["en-US,en;q=0.9", "CL", "en"],
    ["es;q=0,fr", undefined, "fr"],
  ])("prefers the browser languages: %s from %s → %s", (language, country, locale) => {
    expect(detect(language, country)).toBe(locale);
  });

  it.each([
    ["de-DE,de;q=0.9", "AR", "es"],
    ["de-DE", "in", "hi"],
    [undefined, "CN", "zh"],
  ])("falls back to the country: %s from %s → %s", (language, country, locale) => {
    expect(detect(language, country)).toBe(locale);
  });

  it.each([[undefined, undefined], ["de-DE", "DE"], ["*", undefined], [";;,,q=", "zz"]])(
    "falls back to English: %s from %s",
    (language, country) => {
      expect(detect(language, country)).toBe("en");
    },
  );
});

describe("createI18n()", () => {
  const spanish = new Headers({ "accept-language": "es" });
  const at = (path: string) => createI18n(new URL(path, "https://example.com"), spanish);

  it("uses the language from the URL and keeps it in links", () => {
    const i18n = at("/projects?lang=fr");
    expect([i18n.locale, i18n.isExplicit]).toEqual(["fr", true]);
    expect(i18n.href("/experience")).toBe("/experience?lang=fr");
  });

  it("ignores unknown languages and leaves links clean", () => {
    const i18n = at("/projects?lang=xx");
    expect([i18n.locale, i18n.isExplicit]).toEqual(["es", false]);
    expect(i18n.href("/experience")).toBe("/experience");
  });

  it("fills in variables and falls back to the original text", () => {
    const { t, tData } = at("/");
    expect(t("projects.count", { count: 3 })).toBe("3 proyectos en total");
    expect(tData("repo.unknown.desc", "From GitHub")).toBe("From GitHub");
  });
});
