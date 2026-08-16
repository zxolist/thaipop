/** AI-generated store assets (public/) */
export const assets = {
  bannerHome: "/images/banner-home.jpg",
  packBack: "/images/packs/pack-back.jpg",
  blindBox: "/images/packs/blind-box.jpg",
  products: {
    meow: "/images/products/meow.jpg",
    mech: "/images/products/mech.jpg",
    plush: "/images/products/plush.jpg",
    cards: "/images/products/cards.jpg",
    dream: "/images/products/dream.jpg",
    snack: "/images/products/snack.jpg",
    pirate: "/images/products/pirate.jpg",
    monster: "/images/products/monster.jpg",
    ninja: "/images/products/ninja.jpg",
    idol: "/images/products/idol.jpg",
  },
} as const;

export const OPEN_QTY_OPTIONS = [1, 3, 5, 10] as const;
export type OpenQty = (typeof OPEN_QTY_OPTIONS)[number];

/** Cards drawn from one sealed pack (JoyPop-style booster) */
export const CARDS_PER_PACK = 3;

/** pack = JoyPop-style card deck (default for card products) */
export type AnimMode = "box" | "pack" | "spin" | "off";

export const ANIM_STORAGE_KEY = "thaipop_anim_mode";
