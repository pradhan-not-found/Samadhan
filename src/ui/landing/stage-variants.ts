/** Showcase layouts, selectable with `/showcase?v=1|2|3`. Kept out of the client module so the server can read it. */
export const STAGE_VARIANTS = ['layered', 'solo', 'panels'] as const;
export type StageVariant = (typeof STAGE_VARIANTS)[number];
