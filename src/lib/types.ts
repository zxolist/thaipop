export type Locale = "th" | "en";

export type Rarity = "common" | "rare" | "epic" | "legendary" | "secret";

export interface ProductItem {
  id: string;
  name: { th: string; en: string };
  rarity: Rarity;
  probability: number;
  image: string;
}

export type OpenStyle = "box" | "pack" | "spin";

export interface Product {
  id: string;
  slug: string;
  name: { th: string; en: string };
  description: { th: string; en: string };
  category: string;
  price: number;
  currency: "THB";
  cover: string;
  /** Sealed pack / box art for open animation */
  packImage?: string;
  openStyle?: OpenStyle;
  sold: number;
  stock: number;
  tags: string[];
  items: ProductItem[];
}

export interface Category {
  id: string;
  slug: string;
  name: { th: string; en: string };
  icon: string;
  color: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  balance: number;
  points: number;
  /** Collector level (starts at 1) */
  level: number;
  /** EXP toward next level — every ฿50 spent = 1 EXP */
  exp: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

/** Item won from a blind box — lives in the backpack until shipped/sold */
export type BackpackStatus = "in_bag" | "shipping" | "delivered" | "sold";

export interface BackpackItem {
  id: string;
  productId: string;
  productName: { th: string; en: string };
  productPrice: number;
  itemId: string;
  name: { th: string; en: string };
  rarity: Rarity;
  image: string;
  cover: string;
  status: BackpackStatus;
  sellPrice: number;
  obtainedAt: string;
  shippedAt?: string;
  soldAt?: string;
}

export interface Order {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  total: number;
  status: "pending" | "paid" | "shipped" | "completed";
  createdAt: string;
  results?: ProductItem[];
}

export interface Review {
  id: string;
  author: string;
  date: string;
  content: { th: string; en: string };
  avatar: string;
}
