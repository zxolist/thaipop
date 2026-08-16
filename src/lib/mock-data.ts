import type { Category, Product, Review } from "./types";
import { assets } from "./assets";

const p = assets.products;

export const categories: Category[] = [
  {
    id: "c1",
    slug: "figures",
    name: { th: "ฟิกเกอร์", en: "Figures" },
    icon: "figures",
    color: "#FFE100",
  },
  {
    id: "c2",
    slug: "plush",
    name: { th: "ตุ๊กตา", en: "Plush" },
    icon: "plush",
    color: "#FF6B9D",
  },
  {
    id: "c3",
    slug: "cards",
    name: { th: "การ์ด", en: "Cards" },
    icon: "cards",
    color: "#4FACFE",
  },
  {
    id: "c4",
    slug: "anime",
    name: { th: "อนิเมะ", en: "Anime" },
    icon: "anime",
    color: "#A78BFA",
  },
  {
    id: "c5",
    slug: "adventure",
    name: { th: "ผจญภัย", en: "Adventure" },
    icon: "adventure",
    color: "#F97316",
  },
  {
    id: "c6",
    slug: "lifestyle",
    name: { th: "ไลฟ์สไตล์", en: "Lifestyle" },
    icon: "lifestyle",
    color: "#34D399",
  },
];

function items(
  cover: string,
  list: {
    id: string;
    th: string;
    en: string;
    rarity: Product["items"][0]["rarity"];
    probability: number;
  }[],
) {
  return list.map((x) => ({
    id: x.id,
    name: { th: x.th, en: x.en },
    rarity: x.rarity,
    probability: x.probability,
    image: cover,
  }));
}

export const products: Product[] = [
  {
    id: "p1",
    slug: "meow-paradise",
    name: { th: "Meow Paradise Vol.1", en: "Meow Paradise Vol.1" },
    description: {
      th: "กล่องสุ่มแมวน่ารัก 6 แบบ + 1 ซีเคร็ต — เปิดกล่องคลาสสิก",
      en: "Cute cat blind box — 6 regulars + 1 secret. Classic box open.",
    },
    category: "figures",
    price: 89,
    currency: "THB",
    cover: p.meow,
    packImage: assets.blindBox,
    openStyle: "box",
    sold: 12480,
    stock: 320,
    tags: ["hot", "new"],
    items: items(p.meow, [
      { id: "i1", th: "แมวส้ม", en: "Orange Cat", rarity: "common", probability: 28 },
      { id: "i2", th: "แมวขาว", en: "White Cat", rarity: "common", probability: 28 },
      { id: "i3", th: "แมวดำ", en: "Black Cat", rarity: "rare", probability: 18 },
      { id: "i4", th: "แมวสามสี", en: "Calico", rarity: "rare", probability: 12 },
      { id: "i5", th: "แมวซามูไร", en: "Samurai Cat", rarity: "epic", probability: 8 },
      { id: "i6", th: "แมวทอง", en: "Golden Cat", rarity: "legendary", probability: 4.5 },
      { id: "i7", th: "แมวสายรุ้ง (Secret)", en: "Rainbow Cat (Secret)", rarity: "secret", probability: 1.5 },
    ]),
  },
  {
    id: "p2",
    slug: "mech-heroes",
    name: { th: "Mech Heroes Play Series", en: "Mech Heroes Play Series" },
    description: {
      th: "หุ่นยนต์สะสมสเกลเล็ก ดีเทลจัดเต็ม + secret chrome",
      en: "Mini mecha collection with chrome secret.",
    },
    category: "figures",
    price: 159,
    currency: "THB",
    cover: p.mech,
    packImage: assets.blindBox,
    openStyle: "box",
    sold: 8920,
    stock: 180,
    tags: ["hot"],
    items: items(p.mech, [
      { id: "m1", th: "Unit Alpha", en: "Unit Alpha", rarity: "common", probability: 30 },
      { id: "m2", th: "Unit Beta", en: "Unit Beta", rarity: "common", probability: 30 },
      { id: "m3", th: "Unit Gamma", en: "Unit Gamma", rarity: "rare", probability: 20 },
      { id: "m4", th: "Unit Delta", en: "Unit Delta", rarity: "epic", probability: 12 },
      { id: "m5", th: "Unit Omega", en: "Unit Omega", rarity: "legendary", probability: 6 },
      { id: "m6", th: "Chrome Secret", en: "Chrome Secret", rarity: "secret", probability: 2 },
    ]),
  },
  {
    id: "p3",
    slug: "cozy-companion",
    name: { th: "Cozy Companion Plush", en: "Cozy Companion Plush" },
    description: {
      th: "ตุ๊กตาขนนุ่มฟู สีพาสเทล น่ากอดทุกตัว",
      en: "Super-soft pastel plush companions.",
    },
    category: "plush",
    price: 129,
    currency: "THB",
    cover: p.plush,
    packImage: assets.blindBox,
    openStyle: "box",
    sold: 15600,
    stock: 540,
    tags: ["hot", "new"],
    items: items(p.plush, [
      { id: "pl1", th: "หมีครีม", en: "Cream Bear", rarity: "common", probability: 35 },
      { id: "pl2", th: "กระต่ายพีช", en: "Peach Bunny", rarity: "common", probability: 30 },
      { id: "pl3", th: "แพนด้ามินต์", en: "Mint Panda", rarity: "rare", probability: 20 },
      { id: "pl4", th: "จิ้งจอกลาเวนเดอร์", en: "Lavender Fox", rarity: "epic", probability: 10 },
      { id: "pl5", th: "ยูนิคอร์น (Secret)", en: "Unicorn (Secret)", rarity: "secret", probability: 5 },
    ]),
  },
  {
    id: "p4",
    slug: "elemental-boosters",
    name: { th: "Elemental Creatures Pack", en: "Elemental Creatures Pack" },
    description: {
      th: "แพ็คการ์ดมอนสเตอร์ธาตุ — เปิดแพ็คแบบเทรนนิ่งการ์ด สุ่มฮolo ได้!",
      en: "Elemental creature card boosters — pack-open style with holo pulls!",
    },
    category: "cards",
    price: 99,
    currency: "THB",
    cover: p.monster,
    packImage: assets.packBack,
    openStyle: "pack",
    sold: 28400,
    stock: 1200,
    tags: ["hot", "new", "cards"],
    // Happier rates: legendary (A-feel) boosted
    items: items(p.monster, [
      { id: "ec1", th: "Spark Cub", en: "Spark Cub", rarity: "common", probability: 22 },
      { id: "ec2", th: "Leaf Pup", en: "Leaf Pup", rarity: "common", probability: 18 },
      { id: "ec3", th: "Aqua Fin", en: "Aqua Fin", rarity: "rare", probability: 22 },
      { id: "ec4", th: "Ember Fang", en: "Ember Fang", rarity: "epic", probability: 16 },
      { id: "ec5", th: "Storm King", en: "Storm King", rarity: "legendary", probability: 16 },
      { id: "ec6", th: "Prism Beast (Secret)", en: "Prism Beast (Secret)", rarity: "secret", probability: 6 },
    ]),
  },
  {
    id: "p5",
    slug: "grand-sea-crew",
    name: { th: "Grand Sea Crew Box", en: "Grand Sea Crew Box" },
    description: {
      th: "กล่องสุ่มลูกเรือผจญภัยกลางทะเล — ตัวละครโจรสลัดต้นฉบับ ThaiPop",
      en: "Pirate crew blind box — original ThaiPop sea adventure characters.",
    },
    category: "adventure",
    price: 149,
    currency: "THB",
    cover: p.pirate,
    packImage: assets.blindBox,
    openStyle: "box",
    sold: 19200,
    stock: 450,
    tags: ["hot", "new", "adventure"],
    items: items(p.pirate, [
      { id: "gs1", th: "Captain Nok", en: "Captain Nok", rarity: "common", probability: 28 },
      { id: "gs2", th: "Navigator Mae", en: "Navigator Mae", rarity: "common", probability: 26 },
      { id: "gs3", th: "Cook Baan", en: "Cook Baan", rarity: "rare", probability: 18 },
      { id: "gs4", th: "Sniper Pla", en: "Sniper Pla", rarity: "rare", probability: 14 },
      { id: "gs5", th: "First Mate Thunder", en: "First Mate Thunder", rarity: "epic", probability: 8 },
      { id: "gs6", th: "Sea King (Legendary)", en: "Sea King (Legendary)", rarity: "legendary", probability: 4 },
      { id: "gs7", th: "One-Map Treasure (Secret)", en: "One-Map Treasure (Secret)", rarity: "secret", probability: 2 },
    ]),
  },
  {
    id: "p6",
    slug: "shadow-clan",
    name: { th: "Shadow Clan Ninjas", en: "Shadow Clan Ninjas" },
    description: {
      th: "นินจาเงา 5 เผ่า + secret gold — กล่องสุ่มโทนมืดสุดเท่",
      en: "Shadow ninja figures — dark edition + gold secret.",
    },
    category: "anime",
    price: 139,
    currency: "THB",
    cover: p.ninja,
    packImage: assets.blindBox,
    openStyle: "box",
    sold: 9800,
    stock: 300,
    tags: ["new", "anime"],
    items: items(p.ninja, [
      { id: "n1", th: "Clan Fox", en: "Clan Fox", rarity: "common", probability: 30 },
      { id: "n2", th: "Clan Crow", en: "Clan Crow", rarity: "common", probability: 28 },
      { id: "n3", th: "Blade Moon", en: "Blade Moon", rarity: "rare", probability: 20 },
      { id: "n4", th: "Silent Storm", en: "Silent Storm", rarity: "epic", probability: 12 },
      { id: "n5", th: "Void Master", en: "Void Master", rarity: "legendary", probability: 7 },
      { id: "n6", th: "Golden Shadow (Secret)", en: "Golden Shadow (Secret)", rarity: "secret", probability: 3 },
    ]),
  },
  {
    id: "p7",
    slug: "sparkle-stage-idols",
    name: { th: "Sparkle Stage Idols", en: "Sparkle Stage Idols" },
    description: {
      th: "ไอดอลสาวมายากล เปิดกล่องสุ่มตัวละครสเตจพาสเทล",
      en: "Magical idol stage figures — pastel sparkle edition.",
    },
    category: "anime",
    price: 119,
    currency: "THB",
    cover: p.idol,
    packImage: assets.blindBox,
    openStyle: "box",
    sold: 11200,
    stock: 380,
    tags: ["hot", "anime"],
    items: items(p.idol, [
      { id: "id1", th: "Star Melody", en: "Star Melody", rarity: "common", probability: 30 },
      { id: "id2", th: "Heart Beat", en: "Heart Beat", rarity: "common", probability: 28 },
      { id: "id3", th: "Crystal Voice", en: "Crystal Voice", rarity: "rare", probability: 20 },
      { id: "id4", th: "Neon Dream", en: "Neon Dream", rarity: "epic", probability: 12 },
      { id: "id5", th: "Prism Queen", en: "Prism Queen", rarity: "legendary", probability: 7 },
      { id: "id6", th: "Encore Secret", en: "Encore Secret", rarity: "secret", probability: 3 },
    ]),
  },
  {
    id: "p8",
    slug: "hot-card-arena",
    name: { th: "Hot Card Arena Boosters", en: "Hot Card Arena Boosters" },
    description: {
      th: "แพ็คการ์ดอารีน่า — เปิดแบบแพ็คการ์ด ลุ้น Ultra / Secret Art",
      en: "Arena trading card packs — pack-rip open for ultra & secret arts.",
    },
    category: "cards",
    price: 79,
    currency: "THB",
    cover: p.cards,
    packImage: assets.packBack,
    openStyle: "pack",
    sold: 35100,
    stock: 2000,
    tags: ["hot", "cards"],
    // Happier rates — legendary + secret much more common
    items: items(p.cards, [
      { id: "hc1", th: "Arena Rookie", en: "Arena Rookie", rarity: "common", probability: 24 },
      { id: "hc2", th: "Holo Striker", en: "Holo Striker", rarity: "rare", probability: 26 },
      { id: "hc3", th: "Ultra Champion", en: "Ultra Champion", rarity: "epic", probability: 22 },
      { id: "hc4", th: "Arena Legend", en: "Arena Legend", rarity: "legendary", probability: 18 },
      { id: "hc5", th: "Secret Art Champion", en: "Secret Art Champion", rarity: "secret", probability: 10 },
    ]),
  },
  {
    id: "p9",
    slug: "dream-playmates",
    name: { th: "Dream Playmates", en: "Dream Playmates" },
    description: {
      th: "ตัวละครฝันหวาน จากดีไซเนอร์อินดี้",
      en: "Dreamy indie designer characters.",
    },
    category: "figures",
    price: 149,
    currency: "THB",
    cover: p.dream,
    packImage: assets.blindBox,
    openStyle: "box",
    sold: 6700,
    stock: 210,
    tags: ["new"],
    items: items(p.dream, [
      { id: "d1", th: "Star Kid", en: "Star Kid", rarity: "common", probability: 32 },
      { id: "d2", th: "Moon Girl", en: "Moon Girl", rarity: "common", probability: 28 },
      { id: "d3", th: "Cloud Boy", en: "Cloud Boy", rarity: "rare", probability: 22 },
      { id: "d4", th: "Comet", en: "Comet", rarity: "epic", probability: 12 },
      { id: "d5", th: "Galaxy Secret", en: "Galaxy Secret", rarity: "secret", probability: 6 },
    ]),
  },
  {
    id: "p10",
    slug: "street-snack",
    name: { th: "Street Snack Minis", en: "Street Snack Minis" },
    description: {
      th: "ของเล่นธีมสตรีทฟู้ดไทย — มะม่วง ข้าวเหนียว ต้มยำ",
      en: "Thai street-snack themed minis.",
    },
    category: "lifestyle",
    price: 79,
    currency: "THB",
    cover: p.snack,
    packImage: assets.blindBox,
    openStyle: "box",
    sold: 9800,
    stock: 400,
    tags: ["new", "thai"],
    items: items(p.snack, [
      { id: "f1", th: "มะม่วง", en: "Mango", rarity: "common", probability: 30 },
      { id: "f2", th: "ข้าวเหนียว", en: "Sticky Rice", rarity: "common", probability: 30 },
      { id: "f3", th: "ต้มยำ", en: "Tom Yum", rarity: "rare", probability: 22 },
      { id: "f4", th: "ทุเรียน", en: "Durian", rarity: "epic", probability: 12 },
      { id: "f5", th: "มังคุดทอง (Secret)", en: "Golden Mangosteen (Secret)", rarity: "secret", probability: 6 },
    ]),
  },
];

export const livePulls = [
  { user: "Nong***", item: "Prism Beast", rarity: "secret" as const, ago: "12s" },
  { user: "Som***", item: "Sea King", rarity: "legendary" as const, ago: "28s" },
  { user: "Mai***", item: "Chrome Secret", rarity: "secret" as const, ago: "41s" },
  { user: "Bee***", item: "Holo Striker", rarity: "rare" as const, ago: "1m" },
  { user: "Kai***", item: "Golden Shadow", rarity: "secret" as const, ago: "2m" },
  { user: "Pla***", item: "Unit Omega", rarity: "legendary" as const, ago: "3m" },
];

export const reviews: Review[] = [
  {
    id: "r1",
    author: "NongNarak",
    date: "2026-03-12",
    content: {
      th: "เปิดกล่อง Grand Sea แล้วได้ Sea King มือสั่นมาก เว็บสวย ของเข้ากระเป๋าทันที!",
      en: "Pulled Sea King from Grand Sea — hands shaking. Site is clean and bag works!",
    },
    avatar: "N",
  },
  {
    id: "r2",
    author: "Somchai_TH",
    date: "2026-03-10",
    content: {
      th: "แพ็ค Elemental เหมือนเปิดการ์ดจริง ขายคืนเว็บได้เงินกลับเร็ว",
      en: "Elemental packs feel like real card opens. Sell-to-site credits are fair.",
    },
    avatar: "S",
  },
  {
    id: "r3",
    author: "CatLover99",
    date: "2026-03-08",
    content: {
      th: "มีทั้งกล่องสุ่ม แพ็คการ์ด ไอดอล โจรสลัด เลือกสนุกมาก",
      en: "Boxes, card packs, idols, pirates — so much to collect.",
    },
    avatar: "C",
  },
  {
    id: "r4",
    author: "P'Mali",
    date: "2026-03-05",
    content: {
      th: "อนิเมชันเปิดกล่องลื่น ข้ามได้ตอนเปิด 10x สะดวกสุด",
      en: "Box animation is smooth and skip works great on 10x opens.",
    },
    avatar: "P",
  },
  {
    id: "r5",
    author: "SkyGazer",
    date: "2026-03-01",
    content: {
      th: "ThaiPop กลายเป็นแอพเปิดกล่องหลักของฉันแล้ว",
      en: "ThaiPop is my main blind-box app now.",
    },
    avatar: "G",
  },
  {
    id: "r6",
    author: "SunnyDay",
    date: "2026-02-26",
    content: {
      th: "Shadow Clan เท่มาก รีบเก็บครบเซ็ต",
      en: "Shadow Clan looks so cool — going for the full set.",
    },
    avatar: "Y",
  },
];

export const storeGallery = [
  { id: 1, label: "Bangkok Flagship", image: p.meow },
  { id: 2, label: "Card Arena Zone", image: p.monster },
  { id: 3, label: "Sea Crew Pop-up", image: p.pirate },
  { id: 4, label: "Idol Stage", image: p.idol },
  { id: 5, label: "Ninja Alley", image: p.ninja },
  { id: 6, label: "Unbox Studio", image: p.mech },
];

export function getProductById(id: string): Product | undefined {
  return products.find((x) => x.id === id || x.slug === id);
}

export function getProductsByCategory(slug: string): Product[] {
  if (!slug || slug === "all") return products;
  return products.filter((x) => x.category === slug);
}

export function getHotProducts(): Product[] {
  return products.filter((x) => x.tags.includes("hot"));
}

export function getNewProducts(): Product[] {
  return products.filter((x) => x.tags.includes("new"));
}

export function getFeaturedProducts(): Product[] {
  return products.filter((x) =>
    ["p5", "p4", "p6", "p7", "p1"].includes(x.id),
  );
}

export function drawItem(product: Product) {
  const total = product.items.reduce((s, i) => s + i.probability, 0);
  let roll = Math.random() * (total || 100);
  for (const item of product.items) {
    roll -= item.probability;
    if (roll <= 0) return item;
  }
  return product.items[product.items.length - 1];
}

function pickByRarities(
  product: Product,
  rarities: Product["items"][0]["rarity"][],
) {
  const pool = product.items.filter((i) => rarities.includes(i.rarity));
  if (!pool.length) return drawItem(product);
  const total = pool.reduce((s, i) => s + i.probability, 0);
  let roll = Math.random() * total;
  for (const item of pool) {
    roll -= item.probability;
    if (roll <= 0) return item;
  }
  return pool[pool.length - 1];
}

/**
 * Happier pack draw: higher chance of legendary/secret,
 * first pack forces a strong card so users feel good early.
 */
export function drawHappyPack(
  product: Product,
  cardsPerPack = 3,
  opts?: { packIndex?: number; forceHappy?: boolean },
): Product["items"] {
  const cards: Product["items"] = [];
  for (let i = 0; i < cardsPerPack; i++) {
    cards.push(drawItem(product));
  }

  const isHappy =
    opts?.forceHappy || opts?.packIndex === 0 || Math.random() < 0.55;

  const hasLegendaryPlus = cards.some(
    (c) => c.rarity === "legendary" || c.rarity === "secret",
  );
  const hasRarePlus = cards.some(
    (c) =>
      c.rarity === "rare" ||
      c.rarity === "epic" ||
      c.rarity === "legendary" ||
      c.rarity === "secret",
  );

  if (isHappy && !hasLegendaryPlus) {
    const slot = Math.floor(Math.random() * cards.length);
    cards[slot] =
      Math.random() < 0.3
        ? pickByRarities(product, ["secret", "legendary"])
        : pickByRarities(product, ["legendary", "secret", "epic"]);
  } else if (!hasRarePlus) {
    const slot = Math.floor(Math.random() * cards.length);
    cards[slot] = pickByRarities(product, [
      "legendary",
      "epic",
      "rare",
      "secret",
    ]);
  }

  return cards;
}

export const rarityColors: Record<string, string> = {
  common: "bg-slate-200 text-slate-700",
  rare: "bg-sky-200 text-sky-800",
  epic: "bg-violet-200 text-violet-800",
  legendary: "bg-amber-200 text-amber-900",
  secret: "bg-gradient-to-r from-pink-400 to-yellow-300 text-black",
};

export const rarityRing: Record<string, string> = {
  common: "ring-slate-300",
  rare: "ring-sky-400",
  epic: "ring-violet-400",
  legendary: "ring-amber-400",
  secret: "ring-pink-400",
};

export const rarityLabels = {
  th: {
    common: "ธรรมดา",
    rare: "หายาก",
    epic: "เอพิค",
    legendary: "ตำนาน",
    secret: "ซีเคร็ต",
  },
  en: {
    common: "Common",
    rare: "Rare",
    epic: "Epic",
    legendary: "Legendary",
    secret: "Secret",
  },
};
