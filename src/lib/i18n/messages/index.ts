import type { Locale } from "../config";
import { en, type Messages } from "./en";
import { fr } from "./fr";
import { es } from "./es";
import { de } from "./de";
import { it } from "./it";
import { ptBr } from "./pt-br";

const ALL: Record<Locale, Messages> = { en, fr, es, de, it, "pt-br": ptBr };

/** Server-side lookup; client components receive only the section they need as a prop. */
export const getMessages = (locale: Locale): Messages => ALL[locale];
export type { Messages };
