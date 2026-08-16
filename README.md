# ThaiPop (thaipop.gg)

Thai-first blind box & collectible platform scaffold — marketing site + mobile H5 store + demo auth/cart/API.

Inspired by the UX structure of popular blind-box apps (hero, how-it-works, mobile shop, open-box flow). **Original ThaiPop branding and code** — not a proprietary clone of any third-party product.

## Stack

- **Next.js 16** (App Router) + TypeScript
- **Tailwind CSS 4**
- Client state: React Context (locale, auth, cart)
- Demo data + API route stubs ready for a real backend

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) → redirects to `/welcome`.

| Path | Description |
|------|-------------|
| `/welcome` | Marketing landing (hero, stores, steps, shipping, reviews) |
| `/welcome/about` | About / team |
| `/h5` | Mobile store home |
| `/h5/explore` | Catalog + filters |
| `/h5/product/[id]` | Product detail + odds |
| `/h5/open/[id]` | Open-box animation (demo RNG) |
| `/h5/cart` | Cart (localStorage) |
| `/h5/profile` | Profile / balance |
| `/h5/login` | Demo login (any email → ฿1000 balance) |

## i18n

Thai (default) + English toggle. Strings live in `src/lib/i18n.ts`. Preference is saved in `localStorage`.

## API stubs

| Endpoint | Role |
|----------|------|
| `POST /api/auth/login` | Demo user session payload |
| `GET /api/auth/me` | Session placeholder |
| `GET /api/products` | List products (`category`, `tag`, `q`) |
| `GET /api/products/[id]` | Product detail |
| `GET/POST /api/cart` | Cart sync placeholder |
| `POST /api/orders` | Create order + draw results |

Wire these to your database, payments (Omise/PromptPay/Stripe), and auth when ready.

## Project layout

```
src/
  app/
    welcome/          # marketing
    h5/               # mobile store UI
    api/              # route handlers
  components/
    marketing/
    h5/
  contexts/           # Locale, Auth, Cart
  lib/                # types, i18n, mock-data, utils
```

## Next steps (production)

1. Replace `src/lib/mock-data.ts` with a real catalog (DB/CMS).
2. Real auth (NextAuth / Clerk / custom JWT).
3. Payments + inventory + shipping.
4. Provably fair / audited RNG for draws.
5. CDN assets instead of CSS gradients + emoji placeholders.
6. Deploy to Vercel and point `thaipop.gg` DNS.

## License

Private project — all rights reserved by the owner of thaipop.gg.
