import type { ImageMetadata } from "astro";
import analista from "./certificates/analista.webp";
import ingenieria from "./certificates/ingenieria.webp";

export interface Education {
  translationKey: string;
  degree: string;
  institution: string;
  period: string;
  certificate: ImageMetadata;
}

export const education: Education[] = [
  {
    translationKey: "edu.0",
    degree: "Ingeniero en Informática",
    institution: "Universidad Tecnológica de Chile, INACAP",
    period: "2023 – 2024",
    certificate: ingenieria,
  },
  {
    translationKey: "edu.1",
    degree: "Técnico de Nivel Superior Analista Programador",
    institution: "Universidad Tecnológica de Chile, INACAP",
    period: "2019 – 2021",
    certificate: analista,
  },
];
