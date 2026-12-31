import type { en } from "./dictionaries/en";

type Messages = typeof en;
export type MessageKey = keyof Messages;

/** Nombres de las `{variables}` de un mensaje. */
type Variables<Message> = Message extends `${string}{${infer Name}}${infer Rest}`
  ? Name | Variables<Rest>
  : never;

/** Todos los idiomas deben tener las mismas claves y `{variables}` que el inglés. */
export type Dictionary = {
  [Key in MessageKey]: [Variables<Messages[Key]>] extends [never]
    ? string
    : `${string}{${Variables<Messages[Key]>}}${string}`;
};

type TranslateArgs<Key extends MessageKey> = [Variables<Messages[Key]>] extends [never]
  ? []
  : [variables: Record<Variables<Messages[Key]>, string | number>];

export function createTranslator(dictionary: Dictionary) {
  return function t<Key extends MessageKey>(key: Key, ...[variables]: TranslateArgs<Key>): string {
    const values: Record<string, string | number> = variables ?? {};
    return dictionary[key].replace(/\{(\w+)\}/g, (placeholder, name) =>
      String(values[name] ?? placeholder),
    );
  };
}

export type Translate = ReturnType<typeof createTranslator>;
