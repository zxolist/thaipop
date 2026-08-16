"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { H5Header } from "@/components/h5/H5Header";
import { useLocale } from "@/contexts/LocaleContext";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { getProductById } from "@/lib/mock-data";
import { formatTHB } from "@/lib/utils";

export default function CartPage() {
  const { m, pick, locale } = useLocale();
  const { items, total, setQuantity, removeItem, clear } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  const handleCheckout = () => {
    if (!user) {
      router.push("/h5/login");
      return;
    }
    if (items.length === 0) return;
    // Open first item as demo multi-checkout simplification
    const first = items[0];
    router.push(`/h5/open/${first.productId}?qty=${first.quantity}`);
    if (items.length === 1) clear();
  };

  return (
    <div className="bg-surface min-h-dvh">
      <H5Header title={m.nav.cart} />

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-24">
          <div className="mb-4 text-5xl">🛒</div>
          <p className="mb-6 text-sm text-neutral-500">{m.h5.emptyCart}</p>
          <Link
            href="/h5/explore"
            className="rounded-xl bg-[#FFE100] px-6 py-3 text-sm font-bold"
          >
            {m.h5.explore}
          </Link>
        </div>
      ) : (
        <>
          <ul className="space-y-3 p-4">
            {items.map((item) => {
              const product = getProductById(item.productId);
              if (!product) return null;
              return (
                <li
                  key={item.productId}
                  className="flex gap-3 rounded-2xl bg-white p-3 shadow-sm"
                >
                  <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-neutral-100">
                    <Image
                      src={product.cover}
                      alt={pick(product.name)}
                      fill
                      className="object-cover"
                      unoptimized
                      sizes="80px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 text-sm font-bold">
                      {pick(product.name)}
                    </h3>
                    <p className="mt-1 text-sm font-black text-rose-500">
                      {formatTHB(product.price, locale)}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setQuantity(item.productId, item.quantity - 1)
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-100 text-sm font-bold"
                        >
                          −
                        </button>
                        <span className="w-5 text-center text-sm font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setQuantity(item.productId, item.quantity + 1)
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-100 text-sm font-bold"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="text-xs font-semibold text-neutral-400"
                      >
                        {m.h5.remove}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="sticky bottom-20 mx-4 rounded-2xl border border-neutral-100 bg-white p-4 shadow-lg">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-neutral-500">
                {m.h5.total}
              </span>
              <span className="text-xl font-black text-rose-500">
                {formatTHB(total, locale)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full rounded-xl bg-[#FFE100] py-3.5 text-sm font-black active:scale-95"
            >
              {m.h5.checkout}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
