/** Joins CSS Module class names, skipping falsy entries (module lookups are typed `string | undefined`). */
export function cx(...names: readonly (string | false | null | undefined)[]): string {
  return names.filter(Boolean).join(' ');
}
