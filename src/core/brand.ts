export const BRAND_NAME = "FINNOCHI";

export const BRAND_COLORS = {
  terracotta: "#9B4923",
  terracottaWall: "#A85832",
  terracottaDark: "#753315",
  cream: "#EFE6DD",
  charcoal: "#222222",
  peach: "#FFCDB9",
  coralAccent: "#E0533C",
  sage: "#5E8B63",
  saleRed: "#D7263D",
  paperWhite: "#F4F4F0",
  hologramGold: "#FFD86B",
  portalViolet: "#C561E8",
  portalMagenta: "#E08CFF",
  sunCore: "#FF5A36",
  sunRim: "#FFB347",
} as const;

export const CHARACTER_SHIRT_COLORS = {
  lead: BRAND_COLORS.charcoal,
  presenter: BRAND_COLORS.cream,
  friendLime: "#5ED13A",
  friendCoral: BRAND_COLORS.coralAccent,
  friendBlue: "#4DA6E8",
} as const;

export interface CastProfile {
  shirtColor: string;
  jeansColor: string;
  skinColor: string;
  hairColor: string;
}

/**
 * Recurring FINNOCHI cast — reuse these exact characters across every short
 * for instant channel recognition and visual consistency.
 */
export const FINNOCHI_CAST = {
  finn: {
    shirtColor: CHARACTER_SHIRT_COLORS.lead,
    jeansColor: "#38598B",
    skinColor: "#E5B293",
    hairColor: "#4A3123",
  },
  leo: {
    shirtColor: CHARACTER_SHIRT_COLORS.presenter,
    jeansColor: "#2F4566",
    skinColor: "#E5B293",
    hairColor: "#4A3123",
  },
  max: {
    shirtColor: CHARACTER_SHIRT_COLORS.friendLime,
    jeansColor: "#38598B",
    skinColor: "#D69B78",
    hairColor: "#2A1D16",
  },
  sam: {
    shirtColor: CHARACTER_SHIRT_COLORS.friendBlue,
    jeansColor: "#38598B",
    skinColor: "#ECC1A4",
    hairColor: "#6B3420",
  },
} as const satisfies Record<string, CastProfile>;

export type FinnochiCastId = keyof typeof FINNOCHI_CAST;
